/**
 * Earth 64's drivable cars: the Shoggoth World hack's New York sportscar (overlay/newyork_car.c and
 * car_core.inc.c there), as resident code, any number of them (blob object type 1, the param picks
 * the paint), without New York's story (no owner, no radio, no warp to the hood).
 *
 * Mario walks up to a door (either side) and presses B: he hops in. Then:
 *   A        throttle             B        brake, then reverse     stick   steer
 *   R        handbrake: a drift with tyre smoke                    Z       get out (brakes to a
 *   C-up     horn                 C-down   look back                        stop first)
 *   C-left/right  swing the camera round
 * The car follows the ground under its four wheels, slides along walls and buildings (hard hits
 * cost speed, throw sparks and shake the camera), flies off ramps, and stays inside the map: where
 * there is no floor (off the map's edge) it is put back where it last stood.
 */
#include <PR/ultratypes.h>

#include "sm64.h"
#include "behavior_data.h"
#include "geo_commands.h"
#include "object_fields.h"
#include "model_ids.h"
#include "object_constants.h"
#include "audio/external.h"
#include "engine/graph_node.h"
#include "engine/math_util.h"
#include "engine/surface_collision.h"
#include "engine/surface_load.h"
#include "game/camera.h"
#include "game/game_init.h"
#include "game/interaction.h"
#include "game/level_update.h"
#include "game/mario.h"
#include "game/memory.h"
#include "game/object_helpers.h"
#include "game/object_list_processor.h"
#include "game/print.h"
#include "game/rendering_graph_node.h"
#include "game/spawn_sound.h"
#include "e64.h"

#define o gCurrentObject

#define CAR_EXIT_SPEED    10.0f
#define CAR_DOOR_X        172.0f    // where Mario stands to get in / lands getting out (both sides)
#define CAR_DOOR_Z        40.0f
#define MAX_CARS          16

enum E64CarStates {
    CAR_EMPTY,           // parked: B at a door gets Mario in
    CAR_DRIVEN           // Mario drives (ACT_E64_DRIVE runs the physics)
};
enum E64DriveStates { DRIVE_ENTER, DRIVE_ON };

/* the driven car's state (a global: the harness reads it). Offsets as Shoggoth World's struct ShCar. */
struct E64Car {
    struct Object *obj;         // 0x00 the car being driven (or the last one)
    f32 pos[3];                 // 0x04
    f32 vel[3];                 // 0x10 world velocity
    f32 fwdSpeed;               // 0x1C signed, along the nose
    f32 slip;                   // 0x20 sideways
    s16 yaw, pitch;             // 0x24
    s16 roll, bodyRoll;         // 0x28
    s16 wheelSpin, steerAngle;  // 0x2C
    s16 camYaw, camSwing;       // 0x30
    f32 yawVel;                 // 0x34
    f32 steer;                  // 0x38 -1 .. 1 (+ right)
    f32 grip;                   // 0x3C
    f32 rpm;                    // 0x40
    f32 camDist;                // 0x44
    f32 camFocus[3];            // 0x48
    f32 enterFrom[3];           // 0x54
    s32 grounded;               // 0x60
    s32 airTimer;               // 0x64
    s32 crashTimer;             // 0x68
    s32 crashes;                // 0x6C hard hits so far
    s32 kills;                  // 0x70
    s32 squash;                 // 0x74
    s32 hornTimer;              // 0x78
    s32 smokeTimer;             // 0x7C
    s32 hudFrames;              // 0x80 frames the speedometer / prompt were drawn
    s32 camInit;                // 0x84
    s32 braking;                // 0x88
    s32 drifting;               // 0x8C
    s32 warping;                // 0x90 (always 0 here)
    s32 exitRequest;            // 0x94
    s32 lookBack;               // 0x98
    s32 promptShown;            // 0x9C
    s32 sunk;                   // 0xA0
    s32 count;                  // 0xA4 cars in the level
};
struct E64Car gE64Car;
#define CAR_STATE gE64Car

static struct Object *sCars[MAX_CARS];
static Vec3f sSeatSafePos;      // where the driven car last had floor under Mario's seat
static struct Object *sPromptCar;

/* the car's model (base/tools/extract_car_model.py) */
#include "model/car_model.inc.c"
#include "model/car_lod.inc.c"

/* beyond this (units from the camera) the car is drawn by its far model (base/tools/car_lod.py): the full one is
   ~800 triangles, six of them in view took ~10 ms of the RSP's frame in ares */
#define E64_CAR_LOD 2600

#define oE64CarHomeYaw OBJECT_FIELD_S32(0x1B)   // where it was parked (oHome is its spot)

/* ------------------------------------------------------------------------------------ the camera's ray */

/* Moller-Trumbore: distance along the unit ray (orig, dir) to the surface, or -1 if it misses within maxLen */
static f32 ray_surface_distance(Vec3f orig, Vec3f dir, f32 maxLen, struct Surface *surf) {
    f32 e1x, e1y, e1z, e2x, e2y, e2z, hx, hy, hz, sx, sy, sz, qx, qy, qz;
    f32 a, f, u, v, t;
    f32 v0x = surf->vertex1[0], v0y = surf->vertex1[1], v0z = surf->vertex1[2];

    e1x = surf->vertex2[0] - v0x;
    e1y = surf->vertex2[1] - v0y;
    e1z = surf->vertex2[2] - v0z;
    e2x = surf->vertex3[0] - v0x;
    e2y = surf->vertex3[1] - v0y;
    e2z = surf->vertex3[2] - v0z;
    hx = dir[1] * e2z - dir[2] * e2y;
    hy = dir[2] * e2x - dir[0] * e2z;
    hz = dir[0] * e2y - dir[1] * e2x;
    a = e1x * hx + e1y * hy + e1z * hz;
    if (a > -0.0001f && a < 0.0001f) {
        return -1.0f;
    }
    f = 1.0f / a;
    sx = orig[0] - v0x;
    sy = orig[1] - v0y;
    sz = orig[2] - v0z;
    u = f * (sx * hx + sy * hy + sz * hz);
    if (u < 0.0f || u > 1.0f) {
        return -1.0f;
    }
    qx = sy * e1z - sz * e1y;
    qy = sz * e1x - sx * e1z;
    qz = sx * e1y - sy * e1x;
    v = f * (dir[0] * qx + dir[1] * qy + dir[2] * qz);
    if (v < 0.0f || u + v > 1.0f) {
        return -1.0f;
    }
    t = f * (e2x * qx + e2y * qy + e2z * qz);
    return (t > 1.0f && t < maxLen) ? t : -1.0f;
}

/* how far from `from` towards `to` before a static surface is in the way (the full length if none) */
static f32 e64_ray_clear_distance(Vec3f from, Vec3f to) {
    Vec3f dir;
    f32 len, best, t;
    s32 cx0, cz0, cx1, cz1, cx, cz, k;
    struct SurfaceNode *node;

    dir[0] = to[0] - from[0];
    dir[1] = to[1] - from[1];
    dir[2] = to[2] - from[2];
    len = sqrtf(dir[0] * dir[0] + dir[1] * dir[1] + dir[2] * dir[2]);
    if (len < 1.0f) {
        return len;
    }
    dir[0] /= len;
    dir[1] /= len;
    dir[2] /= len;
    best = len;
    cx0 = ((s32) MIN(from[0], to[0]) + LEVEL_BOUNDARY_MAX) / CELL_SIZE;
    cx1 = ((s32) MAX(from[0], to[0]) + LEVEL_BOUNDARY_MAX) / CELL_SIZE;
    cz0 = ((s32) MIN(from[2], to[2]) + LEVEL_BOUNDARY_MAX) / CELL_SIZE;
    cz1 = ((s32) MAX(from[2], to[2]) + LEVEL_BOUNDARY_MAX) / CELL_SIZE;
    cx0 = MAX(0, cx0);
    cz0 = MAX(0, cz0);
    cx1 = MIN(NUM_CELLS_INDEX, cx1);
    cz1 = MIN(NUM_CELLS_INDEX, cz1);
    for (cz = cz0; cz <= cz1; cz++) {
        for (cx = cx0; cx <= cx1; cx++) {
            for (k = 0; k < 3; k++) {
                for (node = gStaticSurfacePartition[cz][cx][k].next; node != NULL; node = node->next) {
                    t = ray_surface_distance(from, dir, best, node->surface);
                    if (t > 0.0f) {
                        best = t;
                    }
                }
            }
        }
    }
    return best;
}

/* ------------------------------------------------------------------------------------ the core */
#define ShCar E64Car
#define ACT_SH_DRIVE ACT_E64_DRIVE
#include "car/car_core.inc.c"

/* ------------------------------------------------------------------------------------ paint */

/* the paint colours (param & 7): the model's paint is (214, 18, 26) */
static const u8 sPaint[8][3] = {
    { 214, 18, 26 },  { 24, 74, 210 },  { 236, 190, 20 }, { 22, 150, 60 },
    { 226, 228, 232 }, { 34, 34, 40 },  { 238, 110, 18 }, { 120, 40, 170 },
};
static Gfx *sBodyDL[8];
static Gfx *sFarDL[8];

/* A copy of the body's vertices in another paint, and of its display list pointing at them. The
   paint's vertex colours are its tint times the baked light plus a white gloss: (r, g, b) =
   tint * k + h, solved from the red and green channels. */
static Gfx *make_variant_of(s32 v, const Vtx *srcVtx, u32 vtxBytes, const Gfx *srcDL, u32 dlBytes) {
    Vtx *vtx = main_pool_alloc(vtxBytes, MEMORY_POOL_LEFT);
    Gfx *dl = main_pool_alloc(dlBytes, MEMORY_POOL_LEFT);
    u32 lo = (u32) srcVtx, hi = lo + vtxBytes;
    s32 i, n = vtxBytes / sizeof(Vtx);

    if (vtx == NULL || dl == NULL) {
        return NULL;
    }
    bcopy(srcVtx, vtx, vtxBytes);
    for (i = 0; i < n; i++) {
        u8 *c = vtx[i].v.cn;
        s32 r = c[0], g = c[1], b = c[2], k;
        if (r > g + 40 && r > b + 40 && g - b < 24 && b - g < 24) {
            // k in 1/256 of the light's scale
            s32 h, ch;
            k = (r - g) * 256 / (214 - 18);
            h = r - 214 * k / 256;
            for (ch = 0; ch < 3; ch++) {
                s32 x = sPaint[v][ch] * k / 256 + h;
                c[ch] = x < 0 ? 0 : x > 255 ? 255 : x;
            }
        }
    }
    bcopy(srcDL, dl, dlBytes);
    for (i = 0; i < (s32) (dlBytes / sizeof(Gfx)); i++) {
        u32 *w = (u32 *) &dl[i];
        if ((w[0] >> 24) == G_VTX && w[1] >= lo && w[1] < hi) {
            w[1] = (u32) vtx + (w[1] - lo);
        }
    }
    osWritebackDCacheAll();
    return dl;
}

static Gfx *make_variant(s32 v) {
    return make_variant_of(v, e64_car_body_vtx, sizeof(e64_car_body_vtx), e64_car_body_dl_opaque, sizeof(e64_car_body_dl_opaque));
}

/* the paints the level's cars use (called at level load, before the level pool) */
void e64_car_prepare_variants(const struct E64Object *objs, s32 count) {
    s32 i, v;

    for (i = 0; i < 8; i++) {
        sBodyDL[i] = NULL;
        sFarDL[i] = NULL;
    }
    for (i = 0; i < count; i++) {
        if (objs[i].type == E64_OBJ_CAR) {
            v = objs[i].param & 7;
            if (v != 0 && sBodyDL[v] == NULL) {
                sBodyDL[v] = make_variant(v);
                sFarDL[v] = make_variant_of(v, e64_car_far_vtx, sizeof(e64_car_far_vtx), e64_car_far_dl, sizeof(e64_car_far_dl));
            }
        }
    }
}

void e64_car_level_init(void) {
    s32 i;

    bzero(&gE64Car, sizeof(gE64Car));
    for (i = 0; i < MAX_CARS; i++) {
        sCars[i] = NULL;
    }
    sPromptCar = NULL;
}

/* the body in its paint (GEO_ASM in the car's geo layout) */
Gfx *geo_e64_car_body(s32 callContext, struct GraphNode *node, UNUSED Mat4 *mtx) {
    struct Object *obj = (struct Object *) gCurGraphNodeObject;
    Gfx *dl = (Gfx *) e64_car_body_dl_opaque;

    if (callContext == GEO_CONTEXT_RENDER) {
        node->flags = (node->flags & 0xFF) | (LAYER_OPAQUE << 8);
        if (obj != NULL && sBodyDL[obj->oBhvParams2ndByte & 7] != NULL) {
            dl = sBodyDL[obj->oBhvParams2ndByte & 7];
        }
        return dl;
    }
    return NULL;
}

/* the far model in the car's paint */
Gfx *geo_e64_car_far(s32 callContext, struct GraphNode *node, UNUSED Mat4 *mtx) {
    struct Object *obj = (struct Object *) gCurGraphNodeObject;
    Gfx *dl = (Gfx *) e64_car_far_dl;

    if (callContext == GEO_CONTEXT_RENDER) {
        node->flags = (node->flags & 0xFF) | (LAYER_OPAQUE << 8);
        if (obj != NULL && sFarDL[obj->oBhvParams2ndByte & 7] != NULL) {
            dl = sFarDL[obj->oBhvParams2ndByte & 7];
        }
        return dl;
    }
    return NULL;
}

/* the wheels roll and steer on the car being driven, the steering wheel turns */
Gfx *geo_e64_car_wheel(s32 callContext, struct GraphNode *node, UNUSED Mat4 *mtx) {
    if (callContext == GEO_CONTEXT_RENDER) {
        if ((struct Object *) gCurGraphNodeObject == gE64Car.obj && gE64Car.obj != NULL
            && gE64Car.obj->oAction == CAR_DRIVEN) {
            car_wheel_node(node, gE64Car.wheelSpin, gE64Car.steerAngle);
        } else {
            car_wheel_node(node, 0, 0);
        }
    }
    return NULL;
}

const GeoLayout e64_car_geo[] = {
    GEO_CULLING_RADIUS(900),
    GEO_OPEN_NODE(),
      GEO_RENDER_RANGE(E64_CAR_LOD, 32767),
      GEO_OPEN_NODE(),
        GEO_ASM(0, geo_e64_car_far),
      GEO_CLOSE_NODE(),
      GEO_RENDER_RANGE(-32768, E64_CAR_LOD),
      GEO_OPEN_NODE(),
        GEO_ASM(0, geo_e64_car_body),
        GEO_DISPLAY_LIST(LAYER_TRANSPARENT, e64_car_body_dl_transparent),
        GEO_SWITCH_CASE(3, geo_switch_anim_state),
        GEO_OPEN_NODE(),
            GEO_NODE_START(),
            GEO_OPEN_NODE(),
                GEO_DISPLAY_LIST(LAYER_OPAQUE, e64_car_lights0_dl_opaque),
            GEO_CLOSE_NODE(),
            GEO_NODE_START(),
            GEO_OPEN_NODE(),
                GEO_DISPLAY_LIST(LAYER_OPAQUE, e64_car_lights1_dl_opaque),
                GEO_DISPLAY_LIST(LAYER_TRANSPARENT, e64_car_lights1_dl_transparent),
            GEO_CLOSE_NODE(),
            GEO_NODE_START(),
            GEO_OPEN_NODE(),
                GEO_DISPLAY_LIST(LAYER_OPAQUE, e64_car_lights2_dl_opaque),
                GEO_DISPLAY_LIST(LAYER_TRANSPARENT, e64_car_lights2_dl_transparent),
            GEO_CLOSE_NODE(),
        GEO_CLOSE_NODE(),
        GEO_TRANSLATE_NODE(LAYER_OPAQUE, 88, 36, 140),
        GEO_OPEN_NODE(),
            GEO_ASM(0, geo_e64_car_wheel),
            GEO_ROTATION_NODE(LAYER_OPAQUE, 0, 0, 0),
            GEO_OPEN_NODE(),
                GEO_DISPLAY_LIST(LAYER_OPAQUE, e64_car_wheel_dl_opaque),
            GEO_CLOSE_NODE(),
        GEO_CLOSE_NODE(),
        GEO_TRANSLATE_NODE(LAYER_OPAQUE, -88, 36, 140),
        GEO_OPEN_NODE(),
            GEO_ASM(1, geo_e64_car_wheel),
            GEO_ROTATION_NODE(LAYER_OPAQUE, 0, 180, 0),
            GEO_OPEN_NODE(),
                GEO_DISPLAY_LIST(LAYER_OPAQUE, e64_car_wheel_dl_opaque),
            GEO_CLOSE_NODE(),
        GEO_CLOSE_NODE(),
        GEO_TRANSLATE_NODE(LAYER_OPAQUE, 88, 36, -150),
        GEO_OPEN_NODE(),
            GEO_ASM(2, geo_e64_car_wheel),
            GEO_ROTATION_NODE(LAYER_OPAQUE, 0, 0, 0),
            GEO_OPEN_NODE(),
                GEO_DISPLAY_LIST(LAYER_OPAQUE, e64_car_wheel_dl_opaque),
            GEO_CLOSE_NODE(),
        GEO_CLOSE_NODE(),
        GEO_TRANSLATE_NODE(LAYER_OPAQUE, -88, 36, -150),
        GEO_OPEN_NODE(),
            GEO_ASM(3, geo_e64_car_wheel),
            GEO_ROTATION_NODE(LAYER_OPAQUE, 0, 180, 0),
            GEO_OPEN_NODE(),
                GEO_DISPLAY_LIST(LAYER_OPAQUE, e64_car_wheel_dl_opaque),
            GEO_CLOSE_NODE(),
        GEO_CLOSE_NODE(),
        GEO_TRANSLATE_NODE(LAYER_OPAQUE, 48, 97, 54),
        GEO_OPEN_NODE(),
            GEO_ROTATION_NODE(LAYER_OPAQUE, -38, 0, 0),
            GEO_OPEN_NODE(),
                GEO_ASM(4, geo_e64_car_wheel),
                GEO_ROTATION_NODE(LAYER_OPAQUE, 0, 0, 0),
                GEO_OPEN_NODE(),
                    GEO_DISPLAY_LIST(LAYER_OPAQUE, e64_car_steer_dl_opaque),
                GEO_CLOSE_NODE(),
            GEO_CLOSE_NODE(),
        GEO_CLOSE_NODE(),
      GEO_CLOSE_NODE(),
    GEO_CLOSE_NODE(),
    GEO_END(),
};

/* ------------------------------------------------------------------------------------ getting in and out */

static void car_start_driving(struct MarioState *m, struct Object *car) {
    struct E64Car *c = &gE64Car;

    c->obj = car;
    car_from_object();
    car->oAction = CAR_DRIVEN;
    c->fwdSpeed = 0.0f;
    c->vel[0] = c->vel[1] = c->vel[2] = 0.0f;
    c->yawVel = c->steer = 0.0f;
    c->enterFrom[0] = m->pos[0];
    c->enterFrom[1] = m->pos[1];
    c->enterFrom[2] = m->pos[2];
    c->grounded = TRUE;
    c->exitRequest = FALSE;
    c->grip = CAR_GRIP;
    vec3f_copy(sSafePos, c->pos);
    vec3f_copy(sSeatSafePos, c->pos);
    c->camInit = FALSE;
    mario_drop_held_object(m);
    set_mario_action(m, ACT_E64_DRIVE, 0);
    play_sound(SOUND_MARIO_HOOHOO, m->marioObj->header.gfx.cameraToObject);
}

static void car_release(void) {
    struct MarioState *m = gMarioState;

    if (gE64Car.obj != NULL) {
        gE64Car.obj->oAction = CAR_EMPTY;
        gE64Car.obj->oAnimState = 0;
    }
    gE64Car.fwdSpeed = 0.0f;
    gE64Car.vel[0] = gE64Car.vel[2] = 0.0f;
    m->marioObj->hitboxRadius = 37.0f;
    m->marioObj->hitboxDownOffset = 0.0f;
}

/* where Mario may land getting out, in the car's frame, in order: by either door, a step further
   out, behind the car, in front of it; the roof last */
static const f32 sOutSpots[][3] = {
    { CAR_DOOR_X, CAR_DOOR_Z, 0x4000 }, { -CAR_DOOR_X, CAR_DOOR_Z, -0x4000 },
    { CAR_DOOR_X + 90.0f, CAR_DOOR_Z, 0x4000 }, { -CAR_DOOR_X - 90.0f, CAR_DOOR_Z, -0x4000 },
    { 0.0f, -CAR_HALF_LEN - 110.0f, 0x8000 }, { 0.0f, CAR_HALF_LEN + 110.0f, 0 },
};

static s32 mario_get_out(struct MarioState *m) {
    struct WallCollisionData wc;
    struct Surface *floor;
    f32 x, z, fy;
    s32 k;

    // (the Z that got him out is spent: in the air the same frame it made him ground-pound)
    m->input &= ~(INPUT_Z_PRESSED | INPUT_Z_DOWN);

    for (k = 0; k < (s32) ARRAY_COUNT(sOutSpots); k++) {
        car_flat(sOutSpots[k][0], sOutSpots[k][1], &x, &z);
        fy = find_floor(x, gE64Car.pos[1] + 150.0f, z, &floor);
        if (floor == NULL || fy < gE64Car.pos[1] - 300.0f || fy > gE64Car.pos[1] + 100.0f) {
            continue;
        }
        wc.x = x;
        wc.y = fy;
        wc.z = z;
        wc.offsetY = 60.0f;
        wc.radius = 50.0f;
        if (find_wall_collisions(&wc) != 0 && (sqr(wc.x - x) + sqr(wc.z - z)) > sqr(25.0f)) {
            continue;
        }
        car_release();
        m->pos[0] = x;
        m->pos[1] = fy + 60.0f;
        m->pos[2] = z;
        m->peakHeight = m->pos[1];
        m->faceAngle[1] = gE64Car.yaw + (s16) (s32) sOutSpots[k][2];
        m->vel[1] = 22.0f;
        mario_set_forward_vel(m, 4.0f);
        vec3f_copy(m->marioObj->header.gfx.pos, m->pos);
        play_sound(SOUND_ACTION_TERRAIN_JUMP, m->marioObj->header.gfx.cameraToObject);
        return set_mario_action(m, ACT_FREEFALL, 0);
    }
    // (boxed in all round: out through the roof -- he hops off it himself)
    car_release();
    m->pos[0] = gE64Car.pos[0];
    m->pos[1] = gE64Car.pos[1] + 220.0f;
    m->pos[2] = gE64Car.pos[2];
    m->peakHeight = m->pos[1];
    m->vel[1] = 30.0f;
    mario_set_forward_vel(m, 0.0f);
    vec3f_copy(m->marioObj->header.gfx.pos, m->pos);
    play_sound(SOUND_ACTION_TERRAIN_JUMP, m->marioObj->header.gfx.cameraToObject);
    return set_mario_action(m, ACT_FREEFALL, 0);
}

/* ------------------------------------------------------------------------------------ ACT_E64_DRIVE */

s32 e64_car_drive(struct MarioState *m) {
    struct E64Car *c = &gE64Car;
    struct Object *car = c->obj;
    Vec3f seat;
    f32 t;

    if (car == NULL) {
        return set_mario_action(m, ACT_FREEFALL, 0);
    }
    m->marioObj->hitboxRadius = 150.0f;
    m->marioObj->hitboxDownOffset = 60.0f;
    m->peakHeight = m->pos[1];
    m->quicksandDepth = 0.0f;
    m->wall = NULL;

    if (m->actionState == DRIVE_ENTER) {
        // the hop in: an arc from where he stood to the seat
        t = m->actionTimer / 14.0f;
        car_to_world(CAR_SEAT_X, CAR_SEAT_Y, CAR_SEAT_Z, seat);
        m->pos[0] = c->enterFrom[0] + (seat[0] - c->enterFrom[0]) * t;
        m->pos[2] = c->enterFrom[2] + (seat[2] - c->enterFrom[2]) * t;
        m->pos[1] = c->enterFrom[1] + (seat[1] - c->enterFrom[1]) * t + sins((s16) (t * 0x8000)) * 130.0f;
        m->faceAngle[1] = approach_s16_symmetric(m->faceAngle[1], c->yaw, 0x1800);
        set_mario_animation(m, t < 0.6f ? MARIO_ANIM_SINGLE_JUMP : MARIO_ANIM_SLIDING_ON_BOTTOM_WITH_LIGHT_OBJ);
        vec3f_copy(m->marioObj->header.gfx.pos, m->pos);
        vec3s_set(m->marioObj->header.gfx.angle, 0, m->faceAngle[1], 0);
        if (++m->actionTimer > 14) {
            m->actionState = DRIVE_ON;
            car->oAnimState = 1;
            play_sound(SOUND_GENERAL_CANNON_UP, car->header.gfx.cameraToObject);
        }
        return FALSE;
    }

    car_physics(m);
    car_sync_object();
    car_effects(m);

    // Mario at the wheel, leaning into the turns, looking where he's going
    mario_seat(m);
    {
        // (Earth 64) his seat must stay over the map: with no floor under it (the car's nose over the
        // map's edge) the game would count him out of bounds -- the car goes back where it was fine
        struct Surface *seatFloor;
        find_floor(m->pos[0], m->pos[1] + 100.0f, m->pos[2], &seatFloor);
        if (seatFloor != NULL) {
            vec3f_copy(sSeatSafePos, c->pos);
        } else {
            vec3f_copy(c->pos, sSeatSafePos);
            c->vel[0] = c->vel[1] = c->vel[2] = 0.0f;
            c->fwdSpeed = 0.0f;
            car_sync_object();
            mario_seat(m);
        }
    }
    set_mario_animation(m, MARIO_ANIM_SLIDING_ON_BOTTOM_WITH_LIGHT_OBJ);
    m->marioBodyState->headAngle[1] = approach_s16_symmetric(m->marioBodyState->headAngle[1],
                                                             (s16) (c->yawVel * 6.0f), 0x400);
    m->marioBodyState->headAngle[0] = 0;
    m->vel[0] = c->vel[0];
    m->vel[1] = c->vel[1];
    m->vel[2] = c->vel[2];
    m->forwardVel = c->fwdSpeed;
    m->slideVelX = c->vel[0];
    m->slideVelZ = c->vel[2];

    if (c->sunk) {
        // in deep water: the car is towed back to where it was parked, Mario swims
        c->sunk = FALSE;
        car_release();
        car->oPosX = car->oHomeX;
        car->oPosY = car->oHomeY;
        car->oPosZ = car->oHomeZ;
        car->oFaceAngleYaw = car->oMoveAngleYaw = car->oE64CarHomeYaw;
        car->oFaceAnglePitch = car->oFaceAngleRoll = 0;
        m->vel[1] = 0.0f;
        return set_mario_action(m, ACT_FREEFALL, 0);
    }
    // out with Z once it has stopped
    if (c->exitRequest && ABS(c->fwdSpeed) < CAR_EXIT_SPEED && c->grounded) {
        c->exitRequest = FALSE;
        return mario_get_out(m);
    }
    return FALSE;
}

/* in the car's flat frame: along (+ nose) and side (+ left) */
static void obj_local(struct Object *car, f32 x, f32 z, f32 *along, f32 *side) {
    f32 dx = x - car->oPosX;
    f32 dz = z - car->oPosZ;
    s16 yaw = car->oFaceAngleYaw;

    *along = dx * sins(yaw) + dz * coss(yaw);
    *side = dx * coss(yaw) - dz * sins(yaw);
}

/* B at a door of a parked car: in (the punch never happens) */
void e64_car_before_mario_step(struct MarioState *m) {
    u32 group = m->action & ACT_GROUP_MASK;
    f32 along, side;
    s32 i;

    gE64Car.promptShown = FALSE;
    sPromptCar = NULL;
    if (gE64Car.count == 0 || m->heldObj != NULL
        || (group != ACT_GROUP_STATIONARY && group != ACT_GROUP_MOVING) || (m->action & ACT_FLAG_AIR)) {
        return;
    }
    for (i = 0; i < MAX_CARS; i++) {
        struct Object *car = sCars[i];
        if (car == NULL || car->oAction != CAR_EMPTY || !(car->activeFlags & ACTIVE_FLAG_ACTIVE)) {
            continue;
        }
        if (ABS(m->pos[0] - car->oPosX) > 600.0f || ABS(m->pos[2] - car->oPosZ) > 600.0f) {
            continue;
        }
        obj_local(car, m->pos[0], m->pos[2], &along, &side);
        if (ABS(ABS(side) - CAR_DOOR_X) < 110.0f && ABS(along - CAR_DOOR_Z) < 150.0f
            && ABS(m->pos[1] - car->oPosY) < 80.0f) {
            gE64Car.promptShown = TRUE;
            sPromptCar = car;
            if (m->input & INPUT_B_PRESSED) {
                m->input &= ~INPUT_B_PRESSED;
                car_start_driving(m, car);
            }
            return;
        }
    }
}

/* ------------------------------------------------------------------------------------ HUD */

void e64_car_hud(void) {
    struct E64Car *c = &gE64Car;

    if (gMarioState->action == ACT_E64_DRIVE && gMarioState->actionState == DRIVE_ON) {
        s32 kmh = (s32) (ABS(c->fwdSpeed) * CAR_KMH + 0.5f);
        // (right-aligned before the unit; '/' and 'V'-less words use Earth 64's own glyphs, e64_level.c)
        print_text_fmt_int(258 - 12 * (kmh >= 100 ? 3 : kmh >= 10 ? 2 : 1), 20, "%d", kmh);
        print_text(262, 20, "KM/H");
        c->hudFrames++;
    } else if (c->promptShown) {
        print_text_centered(160, 40, "B GET IN");
        c->hudFrames++;
    }
}

struct Object *e64_car_object(void) {
    return gE64Car.obj;
}

/* the test tools' camera (e64.h) */
struct E64DebugCam gE64DebugCam;

s32 e64_car_camera(struct Camera *cam) {
    if (gE64DebugCam.on) {
        vec3f_copy(cam->pos, gE64DebugCam.pos);
        vec3f_copy(cam->focus, gE64DebugCam.focus);
        if (gE64DebugCam.on & 8) {
            // bit 3: like the car's camera, never inside a wall (pulled in towards Mario's head)
            Vec3f eye;
            f32 dx, dy, dz, len, clear;
            vec3f_copy(eye, gMarioState->pos);
            eye[1] += 140.0f;
            dx = cam->pos[0] - eye[0];
            dy = cam->pos[1] - eye[1];
            dz = cam->pos[2] - eye[2];
            len = sqrtf(dx * dx + dy * dy + dz * dz);
            clear = e64_ray_clear_distance(eye, cam->pos);
            if (clear < len && len > 1.0f) {
                clear = MAX(120.0f, clear - 70.0f);
                cam->pos[0] = eye[0] + dx / len * clear;
                cam->pos[1] = eye[1] + dy / len * clear;
                cam->pos[2] = eye[2] + dz / len * clear;
            }
        }
        cam->yaw = cam->nextYaw = atan2s(cam->pos[2] - cam->focus[2], cam->pos[0] - cam->focus[0]);
        if (gE64DebugCam.fov > 0.0f) {
            sFOVState.fov = gE64DebugCam.fov;
        }
        gLakituState.posHSpeed = gLakituState.posVSpeed = 1.0f;
        gLakituState.focHSpeed = gLakituState.focVSpeed = 1.0f;
        if (gMarioState->marioObj != NULL) {
            if (gE64DebugCam.on & 2) {
                gMarioState->marioObj->header.gfx.node.flags &= ~GRAPH_RENDER_ACTIVE;
            } else {
                gMarioState->marioObj->header.gfx.node.flags |= GRAPH_RENDER_ACTIVE;
            }
        }
        if (gE64DebugCam.on & 4) {
            gHudDisplay.flags = HUD_DISPLAY_NONE;
        }
        return TRUE;
    }
    return car_camera(cam);
}

/* ------------------------------------------------------------------------------------ the car object */

void bhv_e64_car_init(void) {
    struct Surface *floor;
    f32 y;
    s32 i;

    o->collisionData = segmented_to_virtual(e64_car_collision);
    o->oAction = CAR_EMPTY;
    o->oAnimState = 0;
    o->oCollisionDistance = 1200.0f;
    o->oE64CarHomeYaw = o->oFaceAngleYaw;
    // on the ground under its spot
    y = find_floor(o->oPosX, o->oPosY + 200.0f, o->oPosZ, &floor);
    if (floor != NULL) {
        o->oPosY = o->oHomeY = y;
    }
    for (i = 0; i < MAX_CARS; i++) {
        if (sCars[i] == NULL) {
            sCars[i] = o;
            gE64Car.count++;
            break;
        }
    }
}

void bhv_e64_car_loop(void) {
    struct MarioState *m = gMarioState;

    if (o->oAction == CAR_DRIVEN) {
        // the driver is gone some other way (a star, a warp): the car stays put
        if (m->action != ACT_E64_DRIVE || gE64Car.obj != o) {
            if (gE64Car.obj == o) {
                car_release();
            } else {
                o->oAction = CAR_EMPTY;
            }
        }
        return;
    }
    if (o->oPosY < gE64.header->deathY) {
        // lost off the map: towed back to its spot
        o->oPosX = o->oHomeX;
        o->oPosY = o->oHomeY;
        o->oPosZ = o->oHomeZ;
        o->oFaceAngleYaw = o->oMoveAngleYaw = o->oE64CarHomeYaw;
        o->oFaceAnglePitch = o->oFaceAngleRoll = 0;
    }
    vec3f_set(o->header.gfx.scale, 1.0f, 1.0f, 1.0f);
    load_object_collision_model();
}
