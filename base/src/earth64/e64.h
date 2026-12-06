#ifndef E64_H
#define E64_H

/**
 * Earth 64: the map level. The level itself (ground, buildings, collision, objects) is a data blob
 * the web tool writes into the ROM at E64_BLOB_ROM (docs/ARCHITECTURE.md, "LEVEL BLOB"); this base
 * ROM loads it into RAM as segment 0x0E when the level starts and draws, collides and populates it.
 *
 *   e64_level.c   the level script and geo layout (in LEVEL_BOB's slot), loading the blob, the chunk
 *                 renderer, sky and fog, water boxes, the object list, the death plane, the names
 *   e64_car.c     the drivable car (ported from the Shoggoth World hack's New York sportscar)
 *   e64_map.c     the radar (minimap) and the pause screen's big map
 */

#include <PR/ultratypes.h>
#include "types.h"

#define E64_BLOB_ROM        0x01000000  // where the blob starts in the ROM (web/base/base.json)
#define E64_BLOB_SEGMENT    0x0E
#define E64_VERSION         3           // the newest blob version this base reads (1 and 2 still work)
#define E64_PAGE_SEGMENT    0x0D        // a streamed page's own addresses (set before each paged chunk)

// the object types of the blob's list
enum E64ObjectType {
    E64_OBJ_NONE = 0,
    E64_OBJ_CAR = 1,            // param: colour (0 red, 1 blue, 2 yellow, 3 green, 4 white, 5 black, 6 orange, 7 purple)
    E64_OBJ_YELLOW_COIN = 2,
    E64_OBJ_RED_COIN = 3,       // up to 8; their star appears at the E64_OBJ_RED_COIN_STAR (else above the spawn)
    E64_OBJ_STAR = 4,           // param: star index 0-6
    E64_OBJ_BLUE_COIN = 5,      // worth 5
    E64_OBJ_1UP = 6,
    E64_OBJ_RED_COIN_STAR = 7,  // param: star index -- where the red coins' star appears
};

struct E64Header {
    /*0x00*/ char magic[4];         // "E64L"
    /*0x04*/ u32 version;
    /*0x08*/ u32 totalSize;
    /*0x0C*/ u32 chunkTable;        // seg addr of struct E64Chunk[chunkCount]
    /*0x10*/ u32 chunkCount;
    /*0x14*/ u32 collision;         // seg addr of SM64 collision data (COL_INIT .. COL_END)
    /*0x18*/ u32 surfaceCount;
    /*0x1C*/ u32 objects;           // seg addr of struct E64Object[objectCount]
    /*0x20*/ u32 objectCount;
    /*0x24*/ s16 spawn[3];
    /*0x2A*/ s16 spawnYaw;
    /*0x2C*/ u8 sky[4];
    /*0x30*/ u8 fog[4];
    /*0x34*/ s16 fogNear, fogFar;
    /*0x38*/ s16 halfExtent;
    /*0x3A*/ s16 deathY;
    /*0x3C*/ u8 music;
    /*0x3D*/ u8 terrain;
    /*0x3E*/ u16 flags;
    /*0x40*/ u32 waterBoxes;        // seg addr of s16[6] boxes (x0, z0, x1, z1, y, type) or 0
    /*0x44*/ u32 waterBoxCount;
    /*0x48*/ u32 skybox;            // seg addr of a SKY2 descriptor (skybox.c, FORMAT_NOTES G3) or of u32[80] (SM64 RGBA16 tiles) or 0
    /*0x4C*/ u32 pageTable;         // v2: seg addr of struct E64Page[pageCount]
    /*0x50*/ u32 pageCount;
    /*0x54*/ u32 imageSize;         // v2: bytes in the ROM from the blob's start: the RAM part (totalSize) + the pages
    /*0x58*/ u32 maxPage;           // v2: the biggest page
    /*0x5C*/ s16 borderX, borderZ;  // the level border's half sizes (units): the base keeps Mario inside; 0 = off
    /*0x60*/ char name[32];
    // version 3 (header 0x100 bytes):
    /*0x80*/ u32 pvs;               // seg addr of struct E64Pvs or 0
    /*0x84*/ u32 scrolls;           // seg addr of struct E64Scroll[scrollCount] or 0 (moving textures: water)
    /*0x88*/ u32 scrollCount;
    /*0x8C*/ u32 map;               // seg addr of struct E64Map (the radar's and the pause screen's map) or 0
    /*0x90*/ u32 reserved3[28];
};

/* v3: a moving texture (flowing water, waterfalls): `cmd` is a gsDPSetTileSize in the blob's RAM part (display lists
   call it after loading the texture); every frame the base sets its upper-left corner to frame x (ds, dt) / 256 texels,
   wrapped at (ws, wt) texels (the tile's wrap period). Only the first word changes (one aligned 32-bit store: the RDP
   never sees half an update); the lower-right corner does not matter for a wrapping tile. */
struct E64Scroll {
    u32 cmd;                        // seg addr (0x0E) of the Gfx
    s16 ds, dt;                     // 1/256 texel per frame
    u16 ws, wt;                     // wrap period, texels
};

/* v3: the level's map (web/js/n64/minimap.js; docs/knowledge/engineering/minimap.md): CI8 tiles of tile x tile texels,
   each starting `step` texels after the last (one texel overlap: bilinear filtering never sees a seam), one 256-colour
   RGBA16 TLUT. Texel k of a level is centred at minX + k * upt (z alike). Level 0 lives in the RAM part, level 1
   (twice the texels) and the label strips in the ROM after the pages (offsets from the blob's start). */
struct E64MapLevel {
    f32 upt;                        // units per texel
    f32 minX, minZ;                 // the centre of texel 0 (units)
    u16 nx, nz;                     // tiles
    u32 tiles;                      // level 0: seg addr (RAM part); level 1: ROM offset from the blob's start
};
struct E64Map {
    /*0x00*/ u16 version;           // 1
    /*0x02*/ u16 tile;              // 32
    /*0x04*/ u16 step;              // 31
    /*0x06*/ u16 flags;             // bit 0: street-name labels
    /*0x08*/ f32 metersPerUnit;
    /*0x0C*/ s16 borderX, borderZ;  // the level's half sizes (units)
    /*0x10*/ struct E64MapLevel level[2];
    /*0x38*/ u32 tlut;              // seg addr of u16[256]
    /*0x3C*/ u32 labels;            // seg addr of struct E64MapLabel[labelCount]
    /*0x40*/ u32 labelCount;
    /*0x44*/ u32 pad;
};
/* a street name for the big map: an IA8 strip (w x h, w a multiple of 8) drawn upright, centred on (x, z) */
struct E64MapLabel {
    s16 x, z;
    u16 w, h;
    u8 rank, pad;
    u16 pad2;
    u32 rom;                        // ROM offset from the blob's start
};

/* v3: which chunks can be seen at all from each cell of a grid over the map (web/js/n64/pvs.js), in `levels`
   eye heights, followed by s16 eyeMax[levels][nx * nz] (level l's set holds for a camera no higher than this;
   -32768 = no set) and u8 bits[levels][nx * nz][bytesPerCell] (chunk i visible: bit i & 7 of byte i >> 3). The
   base takes the lowest level that holds; none: everything is drawn */
struct E64Pvs {
    s16 x0, z0;                     // the grid's corner (units)
    u16 cell;                       // cell size (units)
    u16 nx, nz;
    u16 bytesPerCell;
    u16 chunkCount;
    u16 levels;
};

struct E64Chunk {
    s16 minX, minZ, maxX, maxZ;
    s16 minY, maxY;
    u8 layer;
    u8 lodFar;                  // 0: always, else within lodFar * 256 units of the camera
    u8 lodNear;                 // 0: always, else only beyond lodNear * 256 units (the far version of something)
    u8 flags;
    u32 displayList;            // seg addr (0x0D: inside its page)
    // (version 2 only: the version 1 chunk is 20 bytes and ends here)
    u16 page;                   // 0: in the RAM part, else 1 + its index in the page table
    u16 altPage;                // lodNear chunks: the page of the near version; while it is not in RAM, lodNear is ignored
};
#define E64_CHUNK_SIZE_V1 20

/* a streamed page: display lists, vertices and own textures of a few chunks, DMA'd from the ROM into
   the page cache and drawn with segment 0x0D pointing at it */
struct E64Page {
    u32 offset;                 // from the blob's start (E64_BLOB_ROM + offset in the ROM), 16-aligned
    u32 size;                   // bytes, a multiple of 16
    s16 minX, minZ, maxX, maxZ; // where its chunks are
};

struct E64Object {
    u16 type;
    s16 x, y, z, yaw;
    u16 param;
};

// what the level knows (read by the harness too: globals)
struct E64State {
    struct E64Header *header;   // in RAM (segment 0x0E), or the built-in fallback level
    s32 loaded;                 // 1 the ROM's blob, 2 the fallback (no blob / too big)
    u32 poolFreeBefore;         // main pool bytes free just before the blob was allocated
    u32 poolFreeAfter;          // ... after the blob, the objects, the surface pools (level running)
    s32 chunksDrawn;            // last frame
    s32 chunksCulled;
    s32 cars;
    // the page cache (streaming)
    u32 cacheSize;              // bytes
    u32 cacheUsed;
    s32 pagesResident;
    s32 chunksMissing;          // last frame: chunks that would be drawn but their page is not in RAM yet
    s32 pageLoads;              // pages DMA'd since the level started
    u32 bytesLoaded;
    s32 pagesLoading;
    s32 pagesDoomed;            // last frame: pages that make room for nearer ones (not drawn)
    s32 maxMissing;             // the most chunksMissing in one frame since the level started (after its first second)
    s32 chunksMissingNear;      // last frame: ... of them within E64_NEAR units of the camera
    s32 chunksHidden;           // last frame: chunks the PVS left out (v3)
};
#define E64_NEAR 4096
extern struct E64State gE64;

/* the test tools' camera (e64_car.c; tests/world pokes it through the ELF symbol, the game never sets it):
   while `on` is set the camera sits at pos looking at focus (fov > 0 overrides the field of view); on bit 1
   hides Mario, bit 2 the HUD, bit 3 pulls the camera out of walls. skipKinds: chunks whose kind (E64Chunk.flags
   & 31, blob.js CHUNK_KINDS) has its bit set are not drawn (cost attribution in ares). */
struct E64DebugCam {
    s32 on;           // 0x00
    f32 pos[3];       // 0x04
    f32 focus[3];     // 0x10
    f32 fov;          // 0x1C
    u32 skipKinds;    // 0x20
    s32 clipRatio;    // 0x24 test override of the guard band (0 = the base's E64_CLIP_RATIO)
};
/* F3DEX2's guard band: SM64 sets FRUSTRATIO_1 (no guard band), so every triangle crossing a screen edge is
   clipped by the RSP, which costs many times a plain triangle; with a guard band only those crossing it (or
   the near plane) are. The RDP takes the wider coordinates (s11.2) fine. */
#define E64_CLIP_RATIO 3
extern struct E64DebugCam gE64DebugCam;

struct Camera;
struct MarioState;
struct GraphNode;

extern const LevelScript e64_level_entry[];
s32 e64_boot(s16 arg, s32 reg);
u8 *e64_map_name(void);

// the boot (e64_logo.c): the "EARTH 64" logo in the intro's splash, then straight into the map
extern const GeoLayout e64_logo_geo[];
extern const LevelScript e64_start_game[];
s32 e64_logo_update(s16 arg, s32 reg);

// the radar and the pause screen's big map (e64_map.c; read by the harness: keep the offsets)
struct E64MapState {
    /*0x00*/ s32 radarFrames;       // frames the radar was drawn
    /*0x04*/ s32 north;             // the radar's mode: 0 turns with the camera (the camera's view is up), 1 north up
    /*0x08*/ f32 radius;            // the radar's range (units)
    /*0x0C*/ s16 starX, starY;      // last frame: the first star's blip on screen (pixels, y down; 0 = none)
    /*0x10*/ s32 starRim;           // ... it sat on the rim (the star is beyond the radar's range)
    /*0x14*/ s32 page;              // pause: 0 not paused, 1 the big map, 2 the game's pause panel over it
    /*0x18*/ f32 viewX, viewZ;      // the big map's centre (the cursor), units
    /*0x20*/ f32 zoom;              // pixels per unit
    /*0x24*/ s32 zoomStep;          // 0 the whole map .. 3
    /*0x28*/ s32 detailLoaded;      // the big map's level 1 in RAM (1), not yet (0), no room (-1)
    /*0x2C*/ s32 waypoint;          // a marker is set
    /*0x30*/ f32 wayX, wayZ;
    /*0x38*/ s32 hidden;            // bit 0: the radar is off (bits 1-5 leave parts out: tests' cost attribution)
    /*0x3C*/ s32 mapFrames;         // frames the big map was drawn
    /*0x40*/ f32 fwdX, fwdZ;        // the radar's up direction (world)
    /*0x48*/ s32 pauseFrames;       // frames since the pause opened
    /*0x4C*/ s32 radarTiles;        // map tiles drawn by the radar (all frames)
    /*0x50*/ s32 level;             // the big map's level last frame
    /*0x54*/ s32 labelsDrawn;       // street names on the big map last frame
    /*0x58*/ u16 testPress;         // tests only (ares has no pad over GDB): buttons pressed once (the game never sets it)
    /*0x5A*/ s8 testStickX, testStickY; // tests only: the stick held while non-zero (the pause map)
    /*0x5C*/ u32 hudTicks;          // CPU time of the radar last frame (osGetCount ticks, 46.875 MHz)
    /*0x60*/ u32 pauseTicks;        // ... of the big map
};
void e64_map_test_input(void);
extern struct E64MapState gE64Map;
enum { E64_PAUSE_NONE, E64_PAUSE_MAP, E64_PAUSE_MENU, E64_PAUSE_RESUME };
void e64_map_hud(void);
void e64_map_level_init(void);
void e64_pause_open(void);
void e64_pause_close(void);
s32 e64_pause_map(void);
s32 e64_map_hides_world(void);
void *e64_cache_borrow(u32 size);   // (e64_level.c: the top of the page cache, while paused)
void e64_cache_return(void);

// the car (e64_car.c), called from the game's own code (mario.c, camera.c, hud.c)
#define ACT_E64_DRIVE  (0x178 | ACT_FLAG_RIDING_SHELL | ACT_FLAG_INVULNERABLE | ACT_FLAG_ATTACKING \
                        | ACT_FLAG_PAUSE_EXIT | ACT_FLAG_WATER_OR_TEXT) // (an automatic-group id vanilla doesn't use)
void e64_car_before_mario_step(struct MarioState *m);
s32 e64_car_drive(struct MarioState *m);
s32 e64_car_camera(struct Camera *c);
void e64_car_hud(void);
struct Object *e64_car_object(void); // the car being driven (or the last one)
void e64_car_level_init(void);
void e64_car_prepare_variants(const struct E64Object *objs, s32 count);
const struct E64Header *e64_header(void);

// behaviors (data/behavior_data.c via e64_behaviors.inc.c)
void bhv_e64_manager_init(void);
void bhv_e64_manager_loop(void);
void bhv_e64_car_init(void);
void bhv_e64_car_loop(void);
void bhv_e64_blue_coin_init(void);
void bhv_e64_blue_coin_loop(void);
extern const BehaviorScript bhvE64Manager[];
extern const BehaviorScript bhvE64Border[];
void bhv_e64_border_loop(void);
extern const BehaviorScript bhvE64Car[];
extern const BehaviorScript bhvE64BlueCoin[];
extern const BehaviorScript bhvE64QuestRedCoin[];
void bhv_e64_quest_red_coin_init(void);
void bhv_e64_quest_red_coin_loop(void);

#define MODEL_E64_CAR  0x16   // (a level-geometry model id: the map level loads nothing else there)

#endif
