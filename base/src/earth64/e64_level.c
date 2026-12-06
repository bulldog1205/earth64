/**
 * Earth 64: the map level, in LEVEL_BOB's slot (levels/bob/script.c jumps here).
 *
 * At level load the blob the web tool wrote at E64_BLOB_ROM is copied into RAM as segment 0x0E
 * (header -> totalSize). Its collision becomes the area's terrain (the surface pools are sized from
 * it: surface_load.c), its chunk table is drawn by a GEO_ASM renderer with frustum and distance
 * culling, its objects become the area's spawn list, its water boxes the area's water. Without a blob
 * (the bare base ROM) a small built-in plane is loaded instead, so the ROM always boots.
 */
#include <ultra64.h>

#include "sm64.h"
#include "behavior_data.h"
#include "geo_commands.h"
#include "level_commands.h"
#include "model_ids.h"
#include "seq_ids.h"
#include "surface_terrains.h"
#include "segment_symbols.h"
#include "engine/geo_layout.h"
#include "engine/graph_node.h"
#include "engine/math_util.h"
#include "engine/surface_collision.h"
#include "engine/surface_load.h"
#include "game/area.h"
#include "game/camera.h"
#include "game/game_init.h"
#include "game/interaction.h"
#include "game/level_update.h"
#include "game/mario.h"
#include "game/memory.h"
#include "game/object_helpers.h"
#include "game/object_list_processor.h"
#include "game/rendering_graph_node.h"
#include "game/save_file.h"
#include "game/segment2.h"
#include "game/print.h"
#include "game/skybox.h"
#include "e64.h"
#include "actors/common0.h"

#define o gCurrentObject
#define E64_ALIGN16(x) (((x) + 15) & ~15)

void dma_read(u8 *dest, u8 *srcStart, u8 *srcEnd); // (memory.c)
extern struct CameraFOVStatus sFOVState; // (camera.c)

struct E64State gE64;

/* ------------------------------------------------------------------------------------ the fallback */

/* A plain 8000 x 8000 plane, for a ROM without a level blob: the base ROM boots into it. Laid out
   exactly like a blob (segment 0x0E addresses), so the rest of the code needs no special case. */
struct E64Fallback {
    struct E64Header header;
    struct E64Chunk chunk;
    Vtx vtx[4];
    Gfx dl[8];
    s16 col[24];
};
#define FB(field) (0x0E000000 + __builtin_offsetof(struct E64Fallback, field))
#define FB_HALF 4000
static const struct E64Fallback sFallback __attribute__((aligned(16))) = {
    { { 'E', '6', '4', 'L' }, E64_VERSION, sizeof(struct E64Fallback), FB(chunk), 1, FB(col), 2, 0, 0,
      { 0, 0, 0 }, 0, { 120, 170, 230, 255 }, { 200, 220, 240, 255 }, 980, 1000, FB_HALF + 100, -2000,
      0, TERRAIN_GRASS, 0, 0, 0, 0, 0, 0, 0, 0, FB_HALF, FB_HALF, "NO MAP IN THIS ROM" },
    { -FB_HALF, -FB_HALF, FB_HALF, FB_HALF, 0, 0, LAYER_OPAQUE, 0, 0, 0, FB(dl), 0, 0 },
    {
        { { { -FB_HALF, 0, -FB_HALF }, 0, { 0, 0 }, { 0x70, 0x90, 0x60, 0xFF } } },
        { { { -FB_HALF, 0, FB_HALF }, 0, { 0, 0 }, { 0x60, 0x80, 0x50, 0xFF } } },
        { { { FB_HALF, 0, FB_HALF }, 0, { 0, 0 }, { 0x70, 0x90, 0x60, 0xFF } } },
        { { { FB_HALF, 0, -FB_HALF }, 0, { 0, 0 }, { 0x80, 0xA0, 0x70, 0xFF } } },
    },
    {
        gsDPPipeSync(),
        gsSPClearGeometryMode(G_LIGHTING),
        gsDPSetCombineMode(G_CC_SHADE, G_CC_SHADE),
        gsSPVertex((Vtx *) FB(vtx), 4, 0),
        gsSP2Triangles(0, 1, 2, 0x0, 0, 2, 3, 0x0),
        gsSPSetGeometryMode(G_LIGHTING),
        gsSPEndDisplayList(),
    },
    {
        TERRAIN_LOAD_VERTICES, 4,
        -FB_HALF, 0, -FB_HALF, -FB_HALF, 0, FB_HALF, FB_HALF, 0, FB_HALF, FB_HALF, 0, -FB_HALF,
        SURFACE_DEFAULT, 2, 0, 1, 2, 0, 2, 3,
        TERRAIN_LOAD_END,
    },
};

/* ------------------------------------------------------------------------------------ names */

/* ASCII to the game's text encoding (text/us: 0-9, A-Z, a-z, a few signs) */
static void to_sm64_text(u8 *dst, const char *src, s32 max) {
    s32 i;

    for (i = 0; i < max - 1 && src[i] != '\0'; i++) {
        char ch = src[i];
        u8 v = 0x9E; // space
        if (ch >= '0' && ch <= '9') v = ch - '0';
        else if (ch >= 'A' && ch <= 'Z') v = 0x0A + ch - 'A';
        else if (ch >= 'a' && ch <= 'z') v = 0x24 + ch - 'a';
        else if (ch == '\'') v = 0x3E;
        else if (ch == '.') v = 0x3F;
        else if (ch == ',') v = 0x6F;
        else if (ch == '-') v = 0x9F;
        else if (ch == '!') v = 0xF2;
        else if (ch == '?') v = 0xF4;
        else if (ch == '&') v = 0xE5;
        dst[i] = v;
    }
    dst[i] = 0xFF;
}

static u8 sCourseName[3 + 32 + 1];
static u8 sActName[24];
static u8 sHeaderBuf[0x80] __attribute__((aligned(16)));

/* the header, straight from the ROM (or the fallback's) */
static const struct E64Header *rom_header(void) {
    dma_read(sHeaderBuf, (u8 *) E64_BLOB_ROM, (u8 *) E64_BLOB_ROM + sizeof(sHeaderBuf));
    if (sHeaderBuf[0] == 'E' && sHeaderBuf[1] == '6' && sHeaderBuf[2] == '4' && sHeaderBuf[3] == 'L') {
        return (const struct E64Header *) sHeaderBuf;
    }
    return &sFallback.header;
}

/* Earth 64's own HUD glyphs for what SM64's HUD font lacks (V, J, Q, X, Z and '/': the car's "KM/H"),
   put into the HUD font's empty slots (print.c maps 'A'-'Z' to 10-35 and '/' to 55) */
#include "e64_glyphs.h"

static void install_glyphs(void) {
    u8 **lut = segmented_to_virtual(main_hud_lut);
    lut['J' - 55] = (u8 *) sE64GlyphJ;
    lut['Q' - 55] = (u8 *) sE64GlyphQ;
    lut['V' - 55] = (u8 *) sE64GlyphV;
    lut['X' - 55] = (u8 *) sE64GlyphX;
    lut['Z' - 55] = (u8 *) sE64GlyphZ;
    lut[55] = (u8 *) sE64GlyphSLASH;
}

/* At boot (the logo's splash script and e64_start_game, e64_logo.c): the map's name as course 1's, for the
   logo's subtitle and the pause menu; its acts all "FIND THE POWER STARS". */
s32 e64_boot(UNUSED s16 arg, s32 reg) {
    const struct E64Header *h = rom_header();
    void **courses = segmented_to_virtual(seg2_course_name_table);
    void **acts = segmented_to_virtual(seg2_act_name_table);
    char name[33];
    s32 i;

    for (i = 0; i < 32; i++) {
        name[i] = h->name[i];
    }
    name[32] = '\0';
    sCourseName[0] = 0x9E;
    sCourseName[1] = 0x01;
    sCourseName[2] = 0x9E;
    to_sm64_text(sCourseName + 3, name[0] != '\0' ? name : "EARTH 64", 33);
    to_sm64_text(sActName, "FIND THE POWER STARS", sizeof(sActName));
    install_glyphs();
    courses[COURSE_NUM_TO_INDEX(COURSE_BOB)] = sCourseName;
    for (i = 0; i < 6; i++) {
        acts[COURSE_NUM_TO_INDEX(COURSE_BOB) * 6 + i] = sActName;
    }
    return reg;
}

/* the map's name in the game's text encoding (after e64_boot), for the logo's subtitle */
u8 *e64_map_name(void) {
    return sCourseName[0] == 0x9E ? sCourseName + 3 : NULL;
}

const struct E64Header *e64_header(void) {
    return gE64.header;
}

/* ------------------------------------------------------------------------------------ loading */

#define MAX_SPAWNS 512
static struct SpawnInfo *sSpawns;
static s32 sSpawnCount;
static s32 sQuestEnemies, sQuestReds, sQuestRedTotal, sQuestCombatDone, sQuestRedDone;
static s16 sQuestReward[3], sQuestRedReward[3];
static s16 *sWater;

/* reserve what the rest of the level needs after the blob (the level pool's models and graph
   nodes, the surface pools: checked again by the pools themselves) */
#define LEVEL_RESERVE 0x60000

static void add_spawn(s32 model, const BehaviorScript *bhv, s32 x, s32 y, s32 z, s16 yaw, u32 arg) {
    struct SpawnInfo *s;

    if (sSpawnCount >= MAX_SPAWNS) {
        return;
    }
    s = &sSpawns[sSpawnCount++];
    s->startPos[0] = x;
    s->startPos[1] = y;
    s->startPos[2] = z;
    s->startAngle[0] = 0;
    s->startAngle[1] = yaw;
    s->startAngle[2] = 0;
    s->areaIndex = 1;
    s->activeAreaIndex = 1;
    s->behaviorArg = arg;
    s->behaviorScript = (void *) bhv;
    s->model = (struct GraphNode *) (uintptr_t) model; // (the graph node once the models are loaded)
    s->next = NULL;
}

/* chunk groups for cull_chunks: the chunks sorted by (4096-unit cell, lodFar, lodNear), one box per group. A group
   wholly beyond its lodFar, behind the camera, beyond the fog or outside the frustum culls all its chunks with one
   test; the base culled every chunk every frame (~5 us each in ares: 1700 chunks made Zermatt's overview CPU-bound).
   The draw order stays the chunk order (a visible bit per chunk, then one pass over the bits). */
struct E64Group {
    f32 cx, cy, cz, r;
    s16 minX, minY, minZ, maxX, maxY, maxZ;
    u16 first, count;
    u8 lodFar, pad[3];
};
static struct E64Group *sGroups;
static u16 *sGroupIdx;
static u8 *sDrawBits;
static s32 sGroupCount;
#define E64_MAX_GROUPS 1536

static s32 chunk_group_key(const struct E64Chunk *c) {
    s32 cx = (((s32) c->minX + c->maxX) / 2 + 16384) >> 12, cz = (((s32) c->minZ + c->maxZ) / 2 + 16384) >> 12;
    cx = cx < 0 ? 0 : cx > 7 ? 7 : cx;
    cz = cz < 0 ? 0 : cz > 7 ? 7 : cz;
    return ((cz * 8 + cx) << 16) | (c->lodFar << 8) | c->lodNear;
}

static void build_chunk_groups(struct E64Header *h) {
    u8 *base = segmented_to_virtual((void *) h->chunkTable);
    s32 stride = h->version >= 2 ? (s32) sizeof(struct E64Chunk) : E64_CHUNK_SIZE_V1;
    s32 n = h->chunkCount, i, j, gap, g, k0 = 0;

    sGroups = NULL, sGroupIdx = NULL, sDrawBits = NULL, sGroupCount = 0;
    if (n <= 0 || n > 0xFFFF) {
        return;
    }
    sGroupIdx = main_pool_alloc(E64_ALIGN16(n * sizeof(u16)), MEMORY_POOL_LEFT);
    sDrawBits = main_pool_alloc(E64_ALIGN16((n + 7) / 8), MEMORY_POOL_LEFT);
    sGroups = main_pool_alloc(sizeof(struct E64Group) * E64_MAX_GROUPS, MEMORY_POOL_LEFT);
    if (sGroupIdx == NULL || sDrawBits == NULL || sGroups == NULL) {
        sGroups = NULL;
        return;
    }
    for (i = 0; i < (n + 7) / 8; i++) {
        sDrawBits[i] = 0;
    }
    for (i = 0; i < n; i++) {
        sGroupIdx[i] = i;
    }
    // shell sort by key, then by index (the members keep the chunk order)
    for (gap = n / 2; gap > 0; gap /= 2) {
        for (i = gap; i < n; i++) {
            u16 v = sGroupIdx[i];
            s32 kv = chunk_group_key((struct E64Chunk *) (base + v * stride));
            for (j = i; j >= gap; j -= gap) {
                u16 w = sGroupIdx[j - gap];
                s32 kw = chunk_group_key((struct E64Chunk *) (base + w * stride));
                if (kw < kv || (kw == kv && w < v)) {
                    break;
                }
                sGroupIdx[j] = w;
            }
            sGroupIdx[j] = v;
        }
    }
    g = -1;
    for (i = 0; i < n; i++) {
        struct E64Chunk *c = (struct E64Chunk *) (base + sGroupIdx[i] * stride);
        s32 k = chunk_group_key(c);
        if (g < 0 || k != k0) {
            if (++g >= E64_MAX_GROUPS) {
                sGroups = NULL; // (too many: cull chunk by chunk)
                return;
            }
            k0 = k;
            sGroups[g].first = i, sGroups[g].count = 0, sGroups[g].lodFar = c->lodFar;
            sGroups[g].minX = c->minX, sGroups[g].minY = c->minY, sGroups[g].minZ = c->minZ;
            sGroups[g].maxX = c->maxX, sGroups[g].maxY = c->maxY, sGroups[g].maxZ = c->maxZ;
        }
        sGroups[g].count++;
        sGroups[g].minX = MIN(sGroups[g].minX, c->minX), sGroups[g].minY = MIN(sGroups[g].minY, c->minY);
        sGroups[g].minZ = MIN(sGroups[g].minZ, c->minZ), sGroups[g].maxX = MAX(sGroups[g].maxX, c->maxX);
        sGroups[g].maxY = MAX(sGroups[g].maxY, c->maxY), sGroups[g].maxZ = MAX(sGroups[g].maxZ, c->maxZ);
    }
    sGroupCount = g + 1;
    for (g = 0; g < sGroupCount; g++) {
        struct E64Group *G = &sGroups[g];
        f32 ex = (G->maxX - G->minX) * 0.5f, ey = (G->maxY - G->minY) * 0.5f, ez = (G->maxZ - G->minZ) * 0.5f;
        G->cx = G->minX + ex, G->cy = G->minY + ey, G->cz = G->minZ + ez;
        G->r = sqrtf(ex * ex + ey * ey + ez * ez);
    }
}

/* CALL before ALLOC_LEVEL_POOL: the blob into RAM as segment 0x0E, and what is made from it */
s32 e64_load_blob(UNUSED s16 arg, s32 reg) {
    const struct E64Header *rom = rom_header();
    struct E64Header *h;
    const struct E64Object *objs;
    s32 i, redCoins = 0, redStar = -1;
    u32 size = rom->totalSize;

    gE64.poolFreeBefore = main_pool_available();
    gE64.loaded = 2;
    h = (struct E64Header *) &sFallback;
    if (rom != &sFallback.header && rom->version >= 1 && rom->version <= E64_VERSION && size >= sizeof(struct E64Header)
        && size + LEVEL_RESERVE < gE64.poolFreeBefore) {
        void *blob = main_pool_alloc(E64_ALIGN16(size), MEMORY_POOL_LEFT);
        if (blob != NULL) {
            dma_read(blob, (u8 *) E64_BLOB_ROM, (u8 *) E64_BLOB_ROM + E64_ALIGN16(size));
            h = blob;
            gE64.loaded = 1;
        }
    }
    gE64.header = h;
    set_segment_base_addr(E64_BLOB_SEGMENT, (void *) h);
    build_chunk_groups(h);

    objs = segmented_to_virtual((void *) h->objects);
    e64_car_level_init();
    if (h->objectCount != 0) {
        e64_car_prepare_variants(objs, h->objectCount);
    }

    // the spawn list: the arrival point, the manager, then the blob's objects
    sSpawns = main_pool_alloc(sizeof(struct SpawnInfo) * MAX_SPAWNS, MEMORY_POOL_LEFT);
    sSpawnCount = 0;
    sQuestEnemies = sQuestReds = sQuestRedTotal = sQuestCombatDone = sQuestRedDone = 0;
    sQuestReward[0] = h->spawn[0]; sQuestReward[1] = h->spawn[1] + 150; sQuestReward[2] = h->spawn[2];
    sQuestRedReward[0] = h->spawn[0]; sQuestRedReward[1] = h->spawn[1] + 150; sQuestRedReward[2] = h->spawn[2];
    add_spawn(MODEL_NONE, bhvSpinAirborneWarp, h->spawn[0], h->spawn[1] + 600, h->spawn[2], h->spawnYaw,
              WARP_NODE_0A << 16);
    // (after a death: Mario falls in from above, loses a life and gets his health back, as vanilla's
    //  death exits do)
    add_spawn(MODEL_NONE, bhvDeathWarp, h->spawn[0], h->spawn[1] + 600, h->spawn[2], h->spawnYaw,
              WARP_NODE_0B << 16);
    add_spawn(MODEL_NONE, bhvE64Manager, h->spawn[0], h->spawn[1], h->spawn[2], 0, 0);
    add_spawn(MODEL_NONE, bhvE64Border, h->spawn[0], h->spawn[1], h->spawn[2], 0, 0);
    for (i = 0; i < (s32) h->objectCount; i++) {
        const struct E64Object *ob = &objs[i];
        u32 p = ob->param;
        switch (ob->type) {
            case E64_OBJ_CAR:
                add_spawn(MODEL_E64_CAR, bhvE64Car, ob->x, ob->y, ob->z, ob->yaw, (p & 0xFF) << 16);
                gE64.cars++;
                break;
            case 8: // World Adventure: Goomba
                add_spawn(MODEL_GOOMBA, bhvGoomba, ob->x, ob->y, ob->z, ob->yaw, 0);
                sQuestEnemies++;
                break;
            case 9: // World Adventure: Bob-omb
                add_spawn(MODEL_BLACK_BOBOMB, bhvBobomb, ob->x, ob->y, ob->z, ob->yaw, 0);
                sQuestEnemies++;
                break;
            case E64_OBJ_YELLOW_COIN:
                add_spawn(MODEL_YELLOW_COIN, bhvYellowCoin, ob->x, ob->y, ob->z, ob->yaw, 0);
                break;
            case E64_OBJ_RED_COIN:
                if (redCoins < 8) {
                    add_spawn(MODEL_RED_COIN, bhvE64QuestRedCoin, ob->x, ob->y, ob->z, ob->yaw, 0);
                    sQuestRedTotal++;
                    redCoins++;
                }
                break;
            case E64_OBJ_STAR:
                add_spawn(MODEL_STAR, bhvStar, ob->x, ob->y, ob->z, ob->yaw, (p & 0xFF) << 24);
                break;
            case E64_OBJ_BLUE_COIN:
                add_spawn(MODEL_BLUE_COIN, bhvE64BlueCoin, ob->x, ob->y, ob->z, ob->yaw, 0);
                break;
            case E64_OBJ_1UP:
                add_spawn(MODEL_1UP, bhv1Up, ob->x, ob->y, ob->z, ob->yaw, 0);
                break;
            case 10: // combat reward location
                sQuestReward[0] = ob->x; sQuestReward[1] = ob->y; sQuestReward[2] = ob->z;
                break;
            case E64_OBJ_RED_COIN_STAR:
                redStar = i;
                break;
        }
    }
    if (redStar >= 0) {
        sQuestRedReward[0] = objs[redStar].x;
        sQuestRedReward[1] = objs[redStar].y;
        sQuestRedReward[2] = objs[redStar].z;
    }

    // the water boxes, as the game keeps them (gEnvironmentRegions: count, then id x0 z0 x1 z1 y)
    sWater = NULL;
    if (h->waterBoxes != 0 && h->waterBoxCount != 0) {
        const s16 *boxes = segmented_to_virtual((void *) h->waterBoxes);
        s32 n = MIN((s32) h->waterBoxCount, 40);
        sWater = main_pool_alloc(sizeof(s16) * (1 + 6 * n), MEMORY_POOL_LEFT);
        sWater[0] = n;
        for (i = 0; i < n; i++) {
            const s16 *b = boxes + 6 * i;
            s16 *w = sWater + 1 + 6 * i;
            w[0] = (b[5] == 1 ? 50 : 0) + i;  // type 1: toxic gas (ids 50+), else water
            w[1] = MIN(b[0], b[2]);
            w[2] = MIN(b[1], b[3]);
            w[3] = MAX(b[0], b[2]);
            w[4] = MAX(b[1], b[3]);
            w[5] = b[4];
        }
    }
    return reg;
}

/* CALL inside AREA (models loaded): the terrain, the music, the spawn list */
s32 e64_setup_area(UNUSED s16 arg, s32 reg) {
    struct E64Header *h = gE64.header;
    struct Area *a = &gAreas[1];
    s32 i;

    a->terrainData = segmented_to_virtual((void *) h->collision);
    a->terrainType = h->terrain;
    a->musicParam = 0;
    a->musicParam2 = h->music != 0 ? h->music : SEQ_LEVEL_GRASS;
    for (i = 0; i < sSpawnCount; i++) {
        struct SpawnInfo *s = &sSpawns[i];
        s->model = gLoadedGraphNodes[(uintptr_t) s->model];
        s->next = a->objectSpawnInfos;
        a->objectSpawnInfos = s;
    }
    return reg;
}

static void cache_init(void);

/* CALL after MARIO_POS: Mario starts at the map's spawn */
s32 e64_set_mario_pos(UNUSED s16 arg, s32 reg) {
    struct E64Header *h = gE64.header;

    vec3s_set(gMarioSpawnInfo->startPos, h->spawn[0], h->spawn[1], h->spawn[2]);
    vec3s_set(gMarioSpawnInfo->startAngle, 0, h->spawnYaw, 0);
    // the level is loaded (FREE_LEVEL_POOL was before): what is left of the main pool is the page cache
    cache_init();
    return reg;
}

/* ------------------------------------------------------------------------------------ the manager */

void bhv_e64_manager_init(void) {
    gEnvironmentRegions = sWater;
    gE64.poolFreeAfter = main_pool_available();
}

static void quest_reward(s16 *pos, s32 index) {
    struct Object *star = spawn_object_abs_with_rot(o, 0, MODEL_STAR, bhvStar,
        pos[0], pos[1], pos[2], 0, 0, 0);
    star->oBhvParams = (u32) index << 24;
}

void bhv_e64_manager_loop(void) {
    struct MarioState *m = gMarioState;

    if (o->oTimer > 30) {
        s32 remaining = count_objects_with_behavior(bhvGoomba) + count_objects_with_behavior(bhvBobomb);
        if (sQuestEnemies && !sQuestCombatDone && remaining == 0) {
            quest_reward(sQuestReward, 2); sQuestCombatDone = 1;
        }
        if (sQuestRedTotal == 8 && sQuestReds == 8 && !sQuestRedDone) {
            quest_reward(sQuestRedReward, 1); sQuestRedDone = 1;
        }
        if (sQuestEnemies && !sQuestCombatDone) print_text_fmt_int(12, 55, "ENEMIES %d", remaining);
        if (sQuestRedTotal && !sQuestRedDone) print_text_fmt_int(12, 35, "RED COINS %d", sQuestReds);
    }

    e64_map_test_input(); // (tests only: e64.h gE64Map.testPress)

    // below the death plane: lost
    if (m->action != 0 && m->pos[1] < gE64.header->deathY && !(m->action & ACT_FLAG_INTANGIBLE)) {
        level_trigger_warp(m, WARP_OP_DEATH);
    }
}

void bhv_e64_border_loop(void) {
    struct MarioState *m = gMarioState;

    // the level border: the invisible border walls stop him, but an acute corner between a building wall
    // and the border can squeeze him through (SM64 pushes out of each wall separately); so after his step
    // (this object updates after the player's list) his centre is kept a body radius inside the
    // rectangle. Only ever acts at the very edge.
    if (gE64.header != NULL && gE64.header->borderX > 0 && m->marioObj != NULL) {
        f32 lx = gE64.header->borderX - 50.0f, lz = gE64.header->borderZ - 50.0f;
        s32 moved = FALSE;
        if (m->pos[0] > lx) { m->pos[0] = lx; moved = TRUE; }
        if (m->pos[0] < -lx) { m->pos[0] = -lx; moved = TRUE; }
        if (m->pos[2] > lz) { m->pos[2] = lz; moved = TRUE; }
        if (m->pos[2] < -lz) { m->pos[2] = -lz; moved = TRUE; }
        if (moved) {
            // on a steep slope rising towards the inside the step inwards would leave him under the floor
            // (he then fell through it: Shanghai's river bank by the border); back onto it
            struct Surface *floor;
            f32 fy = find_floor(m->pos[0], m->pos[1] + 300.0f, m->pos[2], &floor);
            if (floor != NULL && fy > m->pos[1] && fy - m->pos[1] < 300.0f) {
                m->pos[1] = fy;
                m->marioObj->oPosY = fy;
                m->marioObj->header.gfx.pos[1] = fy;
            }
            m->marioObj->oPosX = m->pos[0];
            m->marioObj->oPosZ = m->pos[2];
            m->marioObj->header.gfx.pos[0] = m->pos[0];
            m->marioObj->header.gfx.pos[2] = m->pos[2];
        }
    }
}

/* blue coins: worth 5, otherwise a yellow coin */
static struct ObjectHitbox sE64BlueCoinHitbox = {
    /* interactType:      */ INTERACT_COIN,
    /* downOffset:        */ 0,
    /* damageOrCoinValue: */ 5,
    /* health:            */ 0,
    /* numLootCoins:      */ 0,
    /* radius:            */ 120,
    /* height:            */ 64,
    /* hurtboxRadius:     */ 0,
    /* hurtboxHeight:     */ 0,
};

void bhv_e64_quest_red_coin_init(void) {
    obj_set_hitbox(o, &sE64BlueCoinHitbox);
    o->oDamageOrCoinValue = 2;
}

void bhv_e64_quest_red_coin_loop(void) {
    if (o->oInteractStatus & INT_STATUS_INTERACTED) {
        sQuestReds++;
        spawn_object(o, MODEL_SPARKLES, bhvCoinSparkles);
        obj_mark_for_deletion(o);
        return;
    }
    o->oAnimState++;
}

void bhv_e64_blue_coin_init(void) {
    obj_set_hitbox(o, &sE64BlueCoinHitbox);
}

void bhv_e64_blue_coin_loop(void) {
    if (o->oInteractStatus & INT_STATUS_INTERACTED) {
        spawn_object(o, MODEL_SPARKLES, bhvCoinSparkles);
        obj_mark_for_deletion(o);
        return;
    }
    o->oAnimState++;
}

/* ------------------------------------------------------------------------------------ the page cache */

/* Blob version 2 streams: a chunk with a page number has its display list, vertices and own textures
   in that page (ROM only). Before it is drawn the page must be in the page cache, a big block of RAM
   taken after the level has loaded; segment 0x0D points at it while the chunk's list runs.
   - A stream thread DMAs requested pages in 16 KB pieces (the audio's own DMAs get the PI in between).
   - Each frame the culling asks for the pages of the visible chunks (and, prefetching, of every page
     near the camera), nearest first, a few at a time.
   - Room is made by evicting pages not drawn for 3 frames (the RDP may still read the last two frames'
     lists): first those nobody wants any more (least recently used), then wanted ones farther away
     than the request. When the cache is full of drawn pages, the farthest one is "doomed" (not drawn
     from now on) and evicted three frames later: near pages always win.
   - A chunk whose page is not in RAM is not drawn that frame (chunksMissing), it never waits. */

#define PAGE_ABSENT  0
#define PAGE_LOADING 1
#define PAGE_READY   2
#define MAX_RESIDENT 1024
#define MAX_WANT     1024
#define MAX_LOADING  8            // pages requested at once (keeps the queue short: priorities stay fresh)
#define PIECE        0x4000       // DMA piece
#define KEEP_FRAMES  3            // a page drawn this recently may still be read by the RDP
#define PREFETCH     5000.0f      // pages this near the camera's focus are loaded even when not in view
#define PREFETCH_BIAS 1000.0f     // ... after the visible ones as near
#define CACHE_SPARE  0x20000      // main pool left free for the frame's display list heap and the rest
#define FAR_PRIO     (PREFETCH + PREFETCH_BIAS) // requests farther than this are "far" ...
#define PREFETCH_SHARE 0.4f      // the prefetched pages' share of the cache, at most
#define FAR_SHARE    0.55f         // ... and may fill the cache only this far (the rest stays free for near pages)

struct PageState {
    u32 addr;          // offset in the cache (valid when not PAGE_ABSENT)
    u32 lastUsed;      // frame it was last drawn
    u32 lastWanted;    // frame it was last visible or near
    u32 doomFrame;     // != 0: not drawn any more (making room for nearer pages) since that frame
    f32 prio;          // distance (smaller = more important), from lastWanted's frame
    u8 state;
    u8 wantQueued;     // in this frame's want list
    u16 pad;
};

static struct PageState *sPages;
static const struct E64Page *sPageTable;
static s32 sPageCount;
static u8 *sCache;
static u32 sCacheSize;
static u16 sRes[MAX_RESIDENT];   // the pages in the cache, by address
static s32 sResCount;
static u16 sWant[MAX_WANT];
static s32 sWantCount;
static u32 sFrame;
static u32 sFirstFrame;

static u32 sBorrowed;          // bytes the pause map borrowed from the cache's top

// the stream thread
static OSThread sStreamThread;
static u64 sStreamStack[0x200];
static OSMesgQueue sReqQueue, sDoneQueue, sPieceQueue;
static OSMesg sReqBuf[16], sDoneBuf[16], sPieceBuf[1];
static OSIoMesg sPieceIo;
static s32 sStreamStarted;
static volatile u32 sReqDst[16];  // (per request slot: RAM address, ROM address, size)
static volatile u32 sReqSrc[16];
static volatile u32 sReqLen[16];
static s32 sReqSlot;

static void stream_thread(UNUSED void *arg) {
    OSMesg msg;

    for (;;) {
        s32 slot;
        u32 dst, src, len;
        osRecvMesg(&sReqQueue, &msg, OS_MESG_BLOCK);
        slot = ((u32) msg >> 16) & 15;
        dst = sReqDst[slot], src = sReqSrc[slot], len = sReqLen[slot];
        osInvalDCache((void *) dst, len);
        while (len != 0) {
            u32 n = len > PIECE ? PIECE : len;
            osPiStartDma(&sPieceIo, OS_MESG_PRI_NORMAL, OS_READ, src, (void *) dst, n, &sPieceQueue);
            osRecvMesg(&sPieceQueue, NULL, OS_MESG_BLOCK);
            src += n, dst += n, len -= n;
        }
        osSendMesg(&sDoneQueue, msg, OS_MESG_BLOCK); // (the page number in the low bits)
    }
}

static void stream_start(void) {
    if (sStreamStarted) {
        return;
    }
    osCreateMesgQueue(&sReqQueue, sReqBuf, ARRAY_COUNT(sReqBuf));
    osCreateMesgQueue(&sDoneQueue, sDoneBuf, ARRAY_COUNT(sDoneBuf));
    osCreateMesgQueue(&sPieceQueue, sPieceBuf, ARRAY_COUNT(sPieceBuf));
    osCreateThread(&sStreamThread, 7, stream_thread, NULL, sStreamStack + ARRAY_COUNT(sStreamStack), 15);
    osStartThread(&sStreamThread);
    sStreamStarted = TRUE;
}

static void page_done(OSMesg msg) {
    s32 p = (u32) msg & 0xFFFF;
    if (sPages != NULL && p < sPageCount && sPages[p].state == PAGE_LOADING) {
        sPages[p].state = PAGE_READY;
    }
    gE64.pagesLoading--;
}

/* all requests done (before the cache's memory goes back to the pool) */
static void stream_drain(void) {
    OSMesg msg;
    while (gE64.pagesLoading > 0) {
        osRecvMesg(&sDoneQueue, &msg, OS_MESG_BLOCK);
        page_done(msg);
    }
}

/* after the level is loaded: the rest of the main pool becomes the page cache */
static void cache_init(void) {
    const struct E64Header *h = gE64.header;
    s32 avail;

    stream_drain();
    sPages = NULL;
    sPageCount = 0;
    sCache = NULL;
    sCacheSize = 0;
    sResCount = 0;
    sBorrowed = 0;
    e64_map_level_init();
    gE64.cacheSize = gE64.cacheUsed = 0;
    gE64.pagesResident = gE64.pageLoads = gE64.pagesLoading = gE64.maxMissing = 0;
    gE64.bytesLoaded = 0;
    // (no pages but a map: a cache all the same, for the pause screen's sharper map level, e64_map.c)
    if (h->version < 2 || ((h->pageCount == 0 || h->pageTable == 0) && !(h->version >= 3 && h->map != 0))) {
        return;
    }
    stream_start();
    sPageTable = segmented_to_virtual((void *) h->pageTable);
    sPageCount = h->pageTable != 0 ? MIN((s32) h->pageCount, 0xFFFF) : 0;
    sPages = main_pool_alloc(sizeof(struct PageState) * MAX(sPageCount, 1), MEMORY_POOL_LEFT);
    if (sPages == NULL) {
        sPageCount = 0;
        return;
    }
    bzero(sPages, sizeof(struct PageState) * sPageCount);
    avail = (s32) main_pool_available() - CACHE_SPARE;
    if (avail > 0x10000) {
        sCache = main_pool_alloc(avail & ~15, MEMORY_POOL_LEFT);
        if (sCache != NULL) {
            sCacheSize = avail & ~15;
        }
    }
    gE64.cacheSize = sCacheSize;
    sFirstFrame = gGlobalTimer;
}

/* (CALL after the level's loop, before CLEAR_LEVEL: no DMA may still write into the cache) */
s32 e64_stream_stop(UNUSED s16 arg, s32 reg) {
    stream_drain();
    sBorrowed = 0;
    e64_map_level_init();
    sPages = NULL;
    sPageCount = 0;
    sCache = NULL;
    sCacheSize = 0;
    sResCount = 0;
    return reg;
}

static void res_remove(s32 k) {
    s32 p = sRes[k], i;
    sPages[p].state = PAGE_ABSENT;
    sPages[p].doomFrame = 0;
    gE64.cacheUsed -= sPageTable[p].size;
    for (i = k; i < sResCount - 1; i++) {
        sRes[i] = sRes[i + 1];
    }
    sResCount--;
}

/* The pause screen's big map borrows the top of the cache for its sharper map level (e64_map.c): only while the
   world is not drawn (paused, for a few frames already, so no display list in flight reads a page there). The pages
   there are dropped, the cache is smaller until e64_cache_return. */
void *e64_cache_borrow(u32 size) {
    s32 i;
    size = E64_ALIGN16(size);
    if (sBorrowed != 0) {
        return sBorrowed >= size ? sCache + sCacheSize : NULL;
    }
    if (sCache == NULL || size + 0x40000 > sCacheSize) {
        return NULL;
    }
    stream_drain(); // (no DMA may still write there)
    for (i = sResCount - 1; i >= 0; i--) {
        s32 p = sRes[i];
        if (sPages[p].addr + sPageTable[p].size > sCacheSize - size) {
            res_remove(i);
        }
    }
    sCacheSize -= size;
    sBorrowed = size;
    gE64.cacheSize = sCacheSize;
    return sCache + sCacheSize;
}

void e64_cache_return(void) {
    if (sBorrowed != 0 && sCache != NULL) {
        sCacheSize += sBorrowed;
        gE64.cacheSize = sCacheSize;
    }
    sBorrowed = 0;
}

/* a gap of `size` bytes in the cache (first fit) -> its offset and the sRes position, or -1 */
static s32 find_gap(u32 size, u32 lo, s32 *at) {
    u32 start = lo;
    s32 i;
    for (i = 0; i <= sResCount; i++) {
        u32 end = i < sResCount ? sPages[sRes[i]].addr : sCacheSize;
        if (end >= start + size) {
            *at = i;
            return (s32) start;
        }
        if (i < sResCount) {
            start = MAX(start, sPages[sRes[i]].addr + sPageTable[sRes[i]].size);
        }
    }
    return -1;
}

/* room for page p (priority prio): evict what may go -> TRUE when it has an address */
static s32 cache_alloc(s32 p, f32 prio) {
    u32 size = sPageTable[p].size;
    s32 tries, i;
    s32 far = prio > FAR_PRIO;
    u32 lo;

    if (size > sCacheSize || sResCount >= MAX_RESIDENT) {
        return FALSE;
    }
    // far pages live in the upper FAR_SHARE of the cache only: the rest is kept for near pages (which may
    // use all of it), so far ones never fragment or fill the room near ones need
    lo = far ? (u32) (sCacheSize * (1.0f - FAR_SHARE)) & ~15 : 0;
    for (tries = 0; tries < 64; tries++) {
        s32 at, addr = find_gap(size, lo, &at), victim = -1;
        if (addr >= 0) {
            for (i = sResCount; i > at; i--) {
                sRes[i] = sRes[i - 1];
            }
            sRes[at] = p;
            sResCount++;
            sPages[p].addr = addr;
            gE64.cacheUsed += size;
            return TRUE;
        }
        // 1: not wanted any more, least recently drawn first; 2: wanted but farther, farthest first
        for (i = 0; i < sResCount; i++) {
            struct PageState *q = &sPages[sRes[i]];
            if (q->state != PAGE_READY || q->lastUsed + KEEP_FRAMES > sFrame || q->addr + sPageTable[sRes[i]].size <= lo) {
                continue;
            }
            if (q->lastWanted + KEEP_FRAMES <= sFrame) {
                if (victim < 0 || sPages[sRes[victim]].lastWanted + KEEP_FRAMES > sFrame
                    || q->lastUsed < sPages[sRes[victim]].lastUsed) {
                    victim = i;
                }
            } else if (q->prio > prio + 512.0f) {
                if (victim < 0 || (sPages[sRes[victim]].lastWanted + KEEP_FRAMES > sFrame && q->prio > sPages[sRes[victim]].prio)) {
                    victim = i;
                }
            }
        }
        if (victim < 0) {
            // all the rest is being drawn: stop drawing the farthest page that is farther than this one
            for (i = 0; i < sResCount && !far; i++) {
                struct PageState *q = &sPages[sRes[i]];
                if (q->state == PAGE_READY && q->doomFrame == 0 && q->prio > prio + 512.0f && q->prio > FAR_PRIO
                    && (victim < 0 || q->prio > sPages[sRes[victim]].prio)) {
                    victim = i;
                }
            }
            if (victim >= 0) {
                sPages[sRes[victim]].doomFrame = sFrame;
            }
            return FALSE;
        }
        res_remove(victim);
    }
    return FALSE;
}

/* the FPU's own square root (libm's sqrtf is a call with an errno branch: ~1500 calls a frame in cull_chunks) */
static inline f32 e64_sqrtf(f32 v) {
    f32 r;
    __asm__("sqrt.s %0, %1" : "=f"(r) : "f"(v));
    return r;
}

static void want_page(s32 p, f32 prio) {
    struct PageState *ps = &sPages[p];

    if (ps->lastWanted != sFrame) {
        ps->lastWanted = sFrame;
        ps->prio = prio;
        ps->wantQueued = FALSE;
    } else if (prio < ps->prio) {
        ps->prio = prio;
    }
    if (ps->state == PAGE_ABSENT && !ps->wantQueued && sWantCount < MAX_WANT) {
        ps->wantQueued = TRUE;
        sWant[sWantCount++] = p;
    }
}

/* the page is in RAM and may be drawn (and is marked drawn) */
static s32 page_ready(s32 p) {
    struct PageState *ps = &sPages[p];
    if (ps->state != PAGE_READY) {
        return FALSE;
    }
    if (ps->doomFrame != 0) {
        // (near again, or not evicted after a second: the pressure is gone)
        if (sFrame - ps->doomFrame < 30 && !(ps->lastWanted == sFrame && ps->prio < FAR_PRIO)) {
            return FALSE;
        }
        ps->doomFrame = 0;
    }
    ps->lastUsed = sFrame;
    return TRUE;
}

static void stream_poll(void) {
    OSMesg msg;
    while (osRecvMesg(&sDoneQueue, &msg, OS_MESG_NOBLOCK) != -1) {
        page_done(msg);
    }
}

/* once a frame, after culling: new loads out (nearest first); far pages kept below FAR_SHARE of the cache */
static void stream_update(const Vec3f focus) {
    s32 i, k;

    // prefetch: the pages nearest the camera's focus, as many as fit in PREFETCH_SHARE of the cache
    {
        static u16 near[64];
        static f32 nearD[64];
        s32 nn = 0, j;
        u32 bytes = 0;
        for (i = 0; i < sPageCount; i++) {
            const struct E64Page *pg = &sPageTable[i];
            f32 qx = focus[0] < pg->minX ? pg->minX - focus[0] : focus[0] > pg->maxX ? focus[0] - pg->maxX : 0.0f;
            f32 qz = focus[2] < pg->minZ ? pg->minZ - focus[2] : focus[2] > pg->maxZ ? focus[2] - pg->maxZ : 0.0f;
            f32 d;
            if (qx >= PREFETCH || qz >= PREFETCH) {
                continue;
            }
            d = e64_sqrtf(qx * qx + qz * qz);
            if (d >= PREFETCH || (nn == 64 && d >= nearD[63])) {
                continue;
            }
            // (sorted insert)
            j = nn < 64 ? nn++ : 63;
            while (j > 0 && nearD[j - 1] > d) {
                near[j] = near[j - 1];
                nearD[j] = nearD[j - 1];
                j--;
            }
            near[j] = i;
            nearD[j] = d;
        }
        for (j = 0; j < nn; j++) {
            bytes += sPageTable[near[j]].size;
            if (j > 0 && bytes > (u32) (sCacheSize * PREFETCH_SHARE)) {
                break;
            }
            want_page(near[j], nearD[j] + PREFETCH_BIAS);
        }
    }
    for (k = 0; k < MAX_LOADING && gE64.pagesLoading < MAX_LOADING && sWantCount > 0; k++) {
        s32 best = 0, p;
        for (i = 1; i < sWantCount; i++) {
            if (sPages[sWant[i]].prio < sPages[sWant[best]].prio) {
                best = i;
            }
        }
        p = sWant[best];
        sWant[best] = sWant[--sWantCount];
        if (!cache_alloc(p, sPages[p].prio)) {
            break;
        }
        sPages[p].state = PAGE_LOADING;
        sReqDst[sReqSlot] = (u32) (sCache + sPages[p].addr);
        sReqSrc[sReqSlot] = E64_BLOB_ROM + sPageTable[p].offset;
        sReqLen[sReqSlot] = sPageTable[p].size;
        osSendMesg(&sReqQueue, (OSMesg) ((sReqSlot << 16) | p), OS_MESG_BLOCK);
        sReqSlot = (sReqSlot + 1) & 15;
        gE64.pagesLoading++;
        gE64.pageLoads++;
        gE64.bytesLoaded += sPageTable[p].size;
    }
    for (i = 0; i < sWantCount; i++) {
        sPages[sWant[i]].wantQueued = FALSE;
    }
    sWantCount = 0;
    gE64.pagesResident = sResCount;
    gE64.pagesDoomed = 0;
    for (i = 0; i < sResCount; i++) {
        if (sPages[sRes[i]].doomFrame != 0) {
            gE64.pagesDoomed++;
        }
    }
}

/* ------------------------------------------------------------------------------------ drawing */

static Gfx *sLayerDL[8];
static u32 sCullFrame = 0xFFFFFFFF;

static void fog_setup(Gfx **g) {
    struct E64Header *h = gE64.header;
    s32 n = h->fogNear, f = h->fogFar;

    if (f <= n || f > 1000) {
        n = 990;
        f = 1000;
    }
    s32 r = gE64DebugCam.clipRatio > 0 ? gE64DebugCam.clipRatio : E64_CLIP_RATIO;

    gMoveWd((*g)++, G_MW_CLIP, G_MWO_CLIP_RNX, r);
    gMoveWd((*g)++, G_MW_CLIP, G_MWO_CLIP_RNY, r);
    gMoveWd((*g)++, G_MW_CLIP, G_MWO_CLIP_RPX, (u16) -r);
    gMoveWd((*g)++, G_MW_CLIP, G_MWO_CLIP_RPY, (u16) -r);
    gDPSetFogColor((*g)++, h->fog[0], h->fog[1], h->fog[2], 255);
    gSPFogPosition((*g)++, n, f);
}

/* Which chunks the camera sees (once a frame), as one display list per layer: a bounding sphere per
   chunk against the view frustum, and the chunk's own distance limits. A paged chunk is drawn when its
   page is in RAM (segment 0x0D set to it first), else its page is asked for. */
/* one visible chunk into its layer's list: its page (streamed) and its display list */
static void draw_chunk(struct E64Chunk *c, s32 layer, Gfx **g, s32 *lastPage, s32 paged, f32 d2, s32 *missing,
                       s32 *missingNear) {
    s32 page = paged ? c->page : 0;

    if (page != 0) {
        if (page > sPageCount) {
            return;
        }
        want_page(page - 1, e64_sqrtf(d2));
        if (!page_ready(page - 1)) {
            (*missing)++;
            if (d2 < (f32) E64_NEAR * E64_NEAR) {
                (*missingNear)++;
            }
            return;
        }
        if (lastPage[layer] != page) {
            gSPSegment(g[layer]++, E64_PAGE_SEGMENT, VIRTUAL_TO_PHYSICAL(sCache + sPages[page - 1].addr));
            lastPage[layer] = page;
        }
    }
    gSPDisplayList(g[layer]++, c->displayList);
    gE64.chunksDrawn++;
}

static void cull_chunks(void) {
    struct E64Header *h = gE64.header;
    u8 *chunkBase = segmented_to_virtual((void *) h->chunkTable);
    s32 stride = h->version >= 2 ? (s32) sizeof(struct E64Chunk) : E64_CHUNK_SIZE_V1;
    s32 paged = h->version >= 2 && sPageCount > 0;
    Vec3f eye, fwd, right, up, focus;
    f32 len, tanV, tanH, kV, kH, fogDepth;
    s32 n = h->chunkCount, i, layer, count[8], lastPage[8], missing = 0, missingNear = 0;
    Gfx *g[8];
    s16 half;
    const u8 *pvsBits;

    sFrame = gGlobalTimer;
    if (paged) {
        stream_poll(); // (pages loaded since the last frame are drawn now)
    }
    vec3f_copy(eye, gCurGraphNodeCamera->pos);
    vec3f_copy(focus, gCurGraphNodeCamera->focus);
    fwd[0] = gCurGraphNodeCamera->focus[0] - eye[0];
    fwd[1] = gCurGraphNodeCamera->focus[1] - eye[1];
    fwd[2] = gCurGraphNodeCamera->focus[2] - eye[2];
    len = sqrtf(fwd[0] * fwd[0] + fwd[1] * fwd[1] + fwd[2] * fwd[2]);
    if (len < 0.001f) {
        fwd[0] = 0.0f, fwd[1] = 0.0f, fwd[2] = -1.0f;
    } else {
        fwd[0] /= len, fwd[1] /= len, fwd[2] /= len;
    }
    // right = fwd x (0,1,0); up = right x fwd
    right[0] = -fwd[2];
    right[1] = 0.0f;
    right[2] = fwd[0];
    len = sqrtf(right[0] * right[0] + right[2] * right[2]);
    if (len < 0.001f) {
        right[0] = 1.0f, right[2] = 0.0f;
    } else {
        right[0] /= len, right[2] /= len;
    }
    up[0] = right[1] * fwd[2] - right[2] * fwd[1];
    up[1] = right[2] * fwd[0] - right[0] * fwd[2];
    up[2] = right[0] * fwd[1] - right[1] * fwd[0];
    half = (s16) (gCurGraphNodeCamFrustum->fov * (65536.0f / 360.0f) * 0.5f) + 0x200; // (a little margin)
    tanV = sins(half) / coss(half);
    tanH = tanV * (4.0f / 3.0f);
    kV = sqrtf(1.0f + tanV * tanV);
    kH = sqrtf(1.0f + tanH * tanH);
    // the depth where the fog is complete (gSPFogPosition max -> NDC z = (max - 500) / 500 -> eye depth with the
    // frustum's near / far): a chunk wholly beyond it would be drawn in the plain fog colour, so it is not drawn
    // (saves 8-15 % of the RSP in elevated views: docs/knowledge/engineering/perf.md)
    fogDepth = 0.0f;
    {
        s32 fn = h->fogNear, ff = h->fogFar;
        f32 zn = gCurGraphNodeCamFrustum->near, zf = gCurGraphNodeCamFrustum->far;
        if (ff > fn && ff < 1000 && zf > zn && zn > 0.0f) {
            f32 A = (zf + zn) / (zf - zn), B = 2.0f * zf * zn / (zf - zn), nd = (ff - 500) / 500.0f;
            if (A - nd > 1e-5f) {
                fogDepth = B / (A - nd);
            }
        }
    }

    for (layer = 0; layer < 8; layer++) {
        count[layer] = 0;
        lastPage[layer] = -1;
    }
    for (i = 0; i < n; i++) {
        count[((struct E64Chunk *) (chunkBase + i * stride))->layer & 7]++;
    }
    for (layer = 0; layer < 8; layer++) {
        sLayerDL[layer] = NULL;
        g[layer] = NULL;
        if (count[layer] != 0) {
            sLayerDL[layer] = g[layer] = alloc_display_list(sizeof(Gfx) * (2 * count[layer] + 9));
            if (g[layer] != NULL) {
                fog_setup(&g[layer]);
            }
        }
    }
    gE64.chunksDrawn = gE64.chunksCulled = gE64.chunksHidden = 0;
    // the PVS of the camera's cell (v3; test camera skipKinds bit 31 turns it off)
    pvsBits = NULL;
    if (h->version >= 3 && h->pvs != 0 && !(gE64DebugCam.skipKinds & 0x80000000u)) {
        const struct E64Pvs *p = segmented_to_virtual((void *) h->pvs);
        s32 ci = (s32) ((eye[0] - p->x0) / p->cell), cj = (s32) ((eye[2] - p->z0) / p->cell);
        if (eye[0] >= p->x0 && eye[2] >= p->z0 && ci < p->nx && cj < p->nz && p->chunkCount == n) {
            const s16 *eyeMax = (const s16 *) (p + 1);
            s32 cells = p->nx * p->nz, l;
            for (l = 0; l < p->levels; l++) {
                if (eye[1] <= eyeMax[l * cells + cj * p->nx + ci]) {
                    pvsBits = (const u8 *) (eyeMax + p->levels * cells) + (l * cells + cj * p->nx + ci) * p->bytesPerCell;
                    break;
                }
            }
        }
    }
    {
        s32 gi, gn = sGroups != NULL ? sGroupCount : 1;
        for (gi = 0; gi < gn; gi++) {
            s32 m, m0 = 0, m1 = n;
            if (sGroups != NULL) {
                struct E64Group *G = &sGroups[gi];
                f32 qx, qy, qz, dx, dy, dz, z, x, y;
                m0 = G->first, m1 = G->first + G->count;
                // the whole group: beyond its lodFar, behind the camera / beyond the fog, outside the frustum
                if (G->lodFar != 0) {
                    f32 far = G->lodFar * 256.0f;
                    qx = eye[0] < G->minX ? G->minX - eye[0] : eye[0] > G->maxX ? eye[0] - G->maxX : 0.0f;
                    qy = eye[1] < G->minY ? G->minY - eye[1] : eye[1] > G->maxY ? eye[1] - G->maxY : 0.0f;
                    qz = eye[2] < G->minZ ? G->minZ - eye[2] : eye[2] > G->maxZ ? eye[2] - G->maxZ : 0.0f;
                    if (qx * qx + qy * qy + qz * qz > far * far) {
                        gE64.chunksCulled += G->count;
                        continue;
                    }
                }
                dx = G->cx - eye[0], dy = G->cy - eye[1], dz = G->cz - eye[2];
                z = dx * fwd[0] + dy * fwd[1] + dz * fwd[2];
                x = dx * right[0] + dz * right[2];
                y = dx * up[0] + dy * up[1] + dz * up[2];
                if (z < -G->r || (fogDepth > 0.0f && z - G->r > fogDepth)
                    || ABS(x) - G->r * kH > z * tanH || ABS(y) - G->r * kV > z * tanV) {
                    gE64.chunksCulled += G->count;
                    continue;
                }
            }
            for (m = m0; m < m1; m++) {
                struct E64Chunk *c;
                f32 ex, ey, ez, dx, dy, dz, r, z, x, y, qx, qy, qz, d2;

                i = sGroups != NULL ? sGroupIdx[m] : m;
                c = (struct E64Chunk *) (chunkBase + i * stride);
                layer = c->layer & 7;
                if (g[layer] == NULL || (gE64DebugCam.skipKinds & (1u << (c->flags & 31)))) {
                    continue;
                }
                if (pvsBits != NULL && !(pvsBits[i >> 3] & (1 << (i & 7)))) {
                    gE64.chunksHidden++;
                    continue;
                }
                // the distance limits first (no square root: about half the chunks are the near or far version of
                // something and leave here); the distance from the camera to the chunk's box, in 3D
                qx = eye[0] < c->minX ? c->minX - eye[0] : eye[0] > c->maxX ? eye[0] - c->maxX : 0.0f;
                qy = eye[1] < c->minY ? c->minY - eye[1] : eye[1] > c->maxY ? eye[1] - c->maxY : 0.0f;
                qz = eye[2] < c->minZ ? c->minZ - eye[2] : eye[2] > c->maxZ ? eye[2] - c->maxZ : 0.0f;
                d2 = qx * qx + qy * qy + qz * qz;
                if (c->lodFar != 0) {
                    f32 far = c->lodFar * 256.0f;
                    if (d2 > far * far) {
                        gE64.chunksCulled++;
                        continue;
                    }
                }
                if (c->lodNear != 0) {
                    f32 near = c->lodNear * 256.0f;
                    // (the near version stands in only once its page is in RAM)
                    if (d2 < near * near && !(paged && c->altPage != 0 && c->altPage <= sPageCount
                                              && sPages[c->altPage - 1].state != PAGE_READY)) {
                        gE64.chunksCulled++;
                        continue;
                    }
                }
                ex = (c->maxX - c->minX) * 0.5f, ey = (c->maxY - c->minY) * 0.5f, ez = (c->maxZ - c->minZ) * 0.5f;
                dx = c->minX + ex - eye[0], dy = c->minY + ey - eye[1], dz = c->minZ + ez - eye[2];
                r = e64_sqrtf(ex * ex + ey * ey + ez * ez);
                z = dx * fwd[0] + dy * fwd[1] + dz * fwd[2];
                if (z < -r || (fogDepth > 0.0f && z - r > fogDepth)) {
                    gE64.chunksCulled++;
                    continue;
                }
                x = dx * right[0] + dz * right[2];
                y = dx * up[0] + dy * up[1] + dz * up[2];
                if (ABS(x) - r * kH > z * tanH || ABS(y) - r * kV > z * tanV) {
                    gE64.chunksCulled++;
                    continue;
                }
                if (sGroups == NULL) {
                    draw_chunk(c, layer, g, lastPage, paged, d2, &missing, &missingNear);
                } else {
                    sDrawBits[i >> 3] |= 1 << (i & 7);
                }
            }
        }
        // (in chunk order, as before the groups: the draw order inside a layer is the blob's)
        if (sGroups != NULL) {
            for (i = 0; i < n; i += 8) {
                s32 b = sDrawBits[i >> 3], k;
                if (b == 0) {
                    continue;
                }
                sDrawBits[i >> 3] = 0;
                for (k = 0; k < 8; k++) {
                    if (b & (1 << k)) {
                        struct E64Chunk *c = (struct E64Chunk *) (chunkBase + (i + k) * stride);
                        f32 qx = eye[0] < c->minX ? c->minX - eye[0] : eye[0] > c->maxX ? eye[0] - c->maxX : 0.0f;
                        f32 qy = eye[1] < c->minY ? c->minY - eye[1] : eye[1] > c->maxY ? eye[1] - c->maxY : 0.0f;
                        f32 qz = eye[2] < c->minZ ? c->minZ - eye[2] : eye[2] > c->maxZ ? eye[2] - c->maxZ : 0.0f;
                        draw_chunk(c, c->layer & 7, g, lastPage, paged, qx * qx + qy * qy + qz * qz, &missing, &missingNear);
                    }
                }
            }
        }
    }
    for (layer = 0; layer < 8; layer++) {
        if (g[layer] != NULL) {
            if (lastPage[layer] >= 0) {
                gSPSegment(g[layer]++, E64_PAGE_SEGMENT, VIRTUAL_TO_PHYSICAL(get_segment_base_addr(E64_PAGE_SEGMENT)));
            }
            gSPEndDisplayList(g[layer]++);
        }
    }
    gE64.chunksMissing = missing;
    gE64.chunksMissingNear = missingNear;
    if (paged) {
        stream_update(focus);
        if (sFrame - sFirstFrame > 30 && missing > gE64.maxMissing) {
            gE64.maxMissing = missing;
        }
    }
}

/* the moving textures (header v3 scrolls): each gsDPSetTileSize's corner advanced to this frame's offset */
static void update_scrolls(void) {
    struct E64Header *h = gE64.header;
    struct E64Scroll *sc;
    s32 i, n;

    if (h->version < 3 || h->scrolls == 0 || (h->scrolls >> 24) != E64_BLOB_SEGMENT) {
        return;
    }
    sc = segmented_to_virtual((void *) h->scrolls);
    n = MIN((s32) h->scrollCount, 64);
    for (i = 0; i < n; i++, sc++) {
        u32 *w = segmented_to_virtual((void *) sc->cmd);
        s32 ps = sc->ws * 256, pt = sc->wt * 256; // the period in 1/256 texels
        s32 fs = 0, ft = 0;
        if (ps > 0) {
            fs = ((s32) ((u32) gGlobalTimer % (u32) ps) * (s32) sc->ds) % ps;
        }
        if (pt > 0) {
            ft = ((s32) ((u32) gGlobalTimer % (u32) pt) * (s32) sc->dt) % pt;
        }
        if (fs < 0) {
            fs += ps;
        }
        if (ft < 0) {
            ft += pt;
        }
        // (10.2 fixed point: 1/256 texel -> 1/4 texel)
        *w = (G_SETTILESIZE << 24) | (((fs >> 6) & 0xFFF) << 12) | ((ft >> 6) & 0xFFF);
    }
}

/* GEO_ASM(layer, e64_geo_chunks): the visible chunks of one render layer */
Gfx *e64_geo_chunks(s32 callContext, struct GraphNode *node, UNUSED Mat4 *mtx) {
    s32 layer = ((struct GraphNodeGenerated *) node)->parameter & 7;

    if (callContext != GEO_CONTEXT_RENDER || gE64.header == NULL) {
        return NULL;
    }
    // (the pause screen's big map covers the whole screen: no world under it)
    if (e64_map_hides_world()) {
        return NULL;
    }
    if (sCullFrame != gGlobalTimer) {
        sCullFrame = gGlobalTimer;
        cull_chunks();
        update_scrolls();
    }
    node->flags = (node->flags & 0xFF) | (layer << 8);
    return sLayerDL[layer];
}

static u16 rgba16(s32 r, s32 g, s32 b) {
    return GPACK_RGBA5551(r, g, b, 1);
}

/* The sky: the sky colour overhead fading into the fog colour at the horizon (where the horizon is
   on screen follows the camera's pitch). Fill rectangles, so it costs next to nothing. */
Gfx *e64_geo_sky(s32 callContext, struct GraphNode *node, UNUSED Mat4 *mtx) {
    struct E64Header *h = gE64.header;
    Gfx *dl, *g;
    f32 fy, len, tanV, horizon;
    s32 y, y0, y1, k, band = 72, rows = 12;
    s16 half;

    if (callContext != GEO_CONTEXT_RENDER || h == NULL) {
        return NULL;
    }
    // a real sky (SM64's skybox renderer, tiles from the blob)
    if (h->skybox != 0 && (h->skybox >> 24) == E64_BLOB_SEGMENT) {
        gSkyboxOverride = segmented_to_virtual((void *) h->skybox);
        dl = create_skybox_facing_camera(0, 0, 90.0f, gLakituState.pos[0], gLakituState.pos[1], gLakituState.pos[2],
                                         gLakituState.focus[0], gLakituState.focus[1], gLakituState.focus[2]);
        gSkyboxOverride = NULL;
        if (dl != NULL) {
            node->flags = (node->flags & 0xFF) | (LAYER_FORCE << 8);
            return dl;
        }
    }
    dl = g = alloc_display_list(sizeof(Gfx) * (8 + 2 * (rows + 2)));
    if (dl == NULL) {
        return NULL;
    }
    // the horizon's height on screen
    fy = gLakituState.focus[1] - gLakituState.pos[1];
    len = sqrtf(sqr(gLakituState.focus[0] - gLakituState.pos[0]) + sqr(gLakituState.focus[2] - gLakituState.pos[2]));
    // (drawn before the camera node: the field of view is the camera's, as geo_camera_fov sets it)
    half = (s16) ((sFOVState.fov > 1.0f ? sFOVState.fov : 45.0f) * (65536.0f / 360.0f) * 0.5f);
    tanV = sins(half) / coss(half);
    horizon = SCREEN_HEIGHT / 2 + (len > 1.0f ? (fy / len) / tanV : 0.0f) * (SCREEN_HEIGHT / 2);
    y1 = (s32) horizon;

    gDPPipeSync(g++);
    gDPSetCycleType(g++, G_CYC_FILL);
    gDPSetRenderMode(g++, G_RM_NOOP, G_RM_NOOP2);
    // overhead
    y0 = y1 - band;
    if (y0 > BORDER_HEIGHT) {
        gDPSetFillColor(g++, (rgba16(h->sky[0], h->sky[1], h->sky[2]) << 16) | rgba16(h->sky[0], h->sky[1], h->sky[2]));
        gDPFillRectangle(g++, 0, BORDER_HEIGHT, SCREEN_WIDTH - 1, MIN(y0, SCREEN_HEIGHT - BORDER_HEIGHT) - 1);
    }
    // the band to the horizon
    for (k = 0; k < rows; k++) {
        s32 r = h->sky[0] + (h->fog[0] - h->sky[0]) * (k + 1) / rows;
        s32 gg = h->sky[1] + (h->fog[1] - h->sky[1]) * (k + 1) / rows;
        s32 b = h->sky[2] + (h->fog[2] - h->sky[2]) * (k + 1) / rows;
        s32 a = y0 + band * k / rows, z = y0 + band * (k + 1) / rows;
        u16 c = rgba16(r, gg, b);
        a = MAX(a, BORDER_HEIGHT);
        z = MIN(z, SCREEN_HEIGHT - BORDER_HEIGHT);
        if (z <= a) {
            continue;
        }
        gDPSetFillColor(g++, (c << 16) | c);
        gDPFillRectangle(g++, 0, a, SCREEN_WIDTH - 1, z - 1);
    }
    // below the horizon
    y = MAX(y1, BORDER_HEIGHT);
    if (y < SCREEN_HEIGHT - BORDER_HEIGHT) {
        u16 c = rgba16(h->fog[0], h->fog[1], h->fog[2]);
        gDPSetFillColor(g++, (c << 16) | c);
        gDPFillRectangle(g++, 0, y, SCREEN_WIDTH - 1, SCREEN_HEIGHT - BORDER_HEIGHT - 1);
    }
    gDPPipeSync(g++);
    gDPSetCycleType(g++, G_CYC_1CYCLE);
    gSPEndDisplayList(g++);
    node->flags = (node->flags & 0xFF) | (LAYER_FORCE << 8);
    return dl;
}

const GeoLayout e64_area_geo[] = {
    GEO_NODE_SCREEN_AREA(10, SCREEN_WIDTH / 2, SCREEN_HEIGHT / 2, SCREEN_WIDTH / 2, SCREEN_HEIGHT / 2),
    GEO_OPEN_NODE(),
        GEO_ZBUFFER(0),
        GEO_OPEN_NODE(),
            GEO_NODE_ORTHO(100),
            GEO_OPEN_NODE(),
                GEO_BACKGROUND(0, e64_geo_sky),
            GEO_CLOSE_NODE(),
        GEO_CLOSE_NODE(),
        GEO_ZBUFFER(1),
        GEO_OPEN_NODE(),
            GEO_CAMERA_FRUSTUM_WITH_FUNC(45, 100, 32000, geo_camera_fov),
            GEO_OPEN_NODE(),
                GEO_CAMERA(CAMERA_MODE_FREE_ROAM, 0, 2000, 6000, 0, 0, 0, geo_camera_main),
                GEO_OPEN_NODE(),
                    GEO_ASM(LAYER_FORCE, e64_geo_chunks),
                    GEO_ASM(LAYER_OPAQUE, e64_geo_chunks),
                    GEO_ASM(LAYER_OPAQUE_DECAL, e64_geo_chunks),
                    GEO_ASM(LAYER_OPAQUE_INTER, e64_geo_chunks),
                    GEO_ASM(LAYER_ALPHA, e64_geo_chunks),
                    GEO_ASM(LAYER_TRANSPARENT, e64_geo_chunks),
                    GEO_ASM(LAYER_TRANSPARENT_DECAL, e64_geo_chunks),
                    GEO_ASM(LAYER_TRANSPARENT_INTER, e64_geo_chunks),
                    GEO_RENDER_OBJ(),
                GEO_CLOSE_NODE(),
            GEO_CLOSE_NODE(),
        GEO_CLOSE_NODE(),
    GEO_CLOSE_NODE(),
    GEO_END(),
};

/* ------------------------------------------------------------------------------------ the level script */

extern const GeoLayout e64_car_geo[];

const LevelScript e64_level_entry[] = {
    INIT_LEVEL(),
    CALL(/*arg*/ 0, /*func*/ e64_load_blob),
    LOAD_MIO0(0x08, _common0_mio0SegmentRomStart, _common0_mio0SegmentRomEnd),
    LOAD_RAW(0x0F, _common0_geoSegmentRomStart, _common0_geoSegmentRomEnd),
    ALLOC_LEVEL_POOL(),
    MARIO(/*model*/ MODEL_MARIO, /*bhvParam*/ BPARAM4(0x01), /*bhv*/ bhvMario),
    LOAD_MODEL_FROM_GEO(MODEL_E64_CAR, e64_car_geo),
    LOAD_MODEL_FROM_GEO(MODEL_GOOMBA, goomba_geo),
    LOAD_MODEL_FROM_GEO(MODEL_BLACK_BOBOMB, black_bobomb_geo),

    AREA(/*index*/ 1, e64_area_geo),
        WARP_NODE(/*id*/ WARP_NODE_0A,      /*destLevel*/ LEVEL_BOB, /*destArea*/ 1, /*destNode*/ WARP_NODE_0A, /*flags*/ WARP_NO_CHECKPOINT),
        WARP_NODE(/*id*/ WARP_NODE_SUCCESS, /*destLevel*/ LEVEL_BOB, /*destArea*/ 1, /*destNode*/ WARP_NODE_0A, /*flags*/ WARP_NO_CHECKPOINT),
        WARP_NODE(/*id*/ WARP_NODE_0B,      /*destLevel*/ LEVEL_BOB, /*destArea*/ 1, /*destNode*/ WARP_NODE_0B, /*flags*/ WARP_NO_CHECKPOINT),
        WARP_NODE(/*id*/ WARP_NODE_DEATH,   /*destLevel*/ LEVEL_BOB, /*destArea*/ 1, /*destNode*/ WARP_NODE_0B, /*flags*/ WARP_NO_CHECKPOINT),
        CALL(/*arg*/ 0, /*func*/ e64_setup_area),
    END_AREA(),

    FREE_LEVEL_POOL(),
    MARIO_POS(/*area*/ 1, /*yaw*/ 0, /*pos*/ 0, 0, 0),
    CALL(/*arg*/ 0, /*func*/ e64_set_mario_pos),
    CALL(/*arg*/ 0, /*func*/ lvl_init_or_update),
    CALL_LOOP(/*arg*/ 1, /*func*/ lvl_init_or_update),
    CALL(/*arg*/ 0, /*func*/ e64_stream_stop),
    CLEAR_LEVEL(),
    SLEEP_BEFORE_EXIT(/*frames*/ 1),
    EXIT(),
};
