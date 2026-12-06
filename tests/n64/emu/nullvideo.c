/* A mupen64plus video plugin that draws nothing: the world suite's headless gameplay runs (play_test.py with
 * E64_HEADLESS=1, M64_GFX=<this .so>). Every display list the HLE RSP forwards is acknowledged at once (the RDP
 * "full sync" interrupt the game waits for, as the real plugins raise it at the list's end), nothing is rendered,
 * no GL context is made. The emulated game runs exactly as with a real plugin (the video plugin has no say in the
 * CPU / RSP timing); screenshots come back black.
 *   cc -O2 -shared -fPIC -I<mupen api> -o nullvideo.so nullvideo.c      (tests/n64/emu/build_nullvideo.sh) */
#include <string.h>

#define M64P_PLUGIN_PROTOTYPES 1
#include "m64p_types.h"
#include "m64p_plugin.h"

static GFX_INFO sGfx;
static void (*sRender)(int);

EXPORT m64p_error CALL PluginStartup(m64p_dynlib_handle core, void *ctx, void (*dbg)(void *, int, const char *)) {
    (void) core; (void) ctx; (void) dbg;
    return M64ERR_SUCCESS;
}
EXPORT m64p_error CALL PluginShutdown(void) { return M64ERR_SUCCESS; }
EXPORT m64p_error CALL PluginGetVersion(m64p_plugin_type *type, int *ver, int *api, const char **name, int *caps) {
    if (type) *type = M64PLUGIN_GFX;
    if (ver) *ver = 0x010000;
    if (api) *api = 0x020200;
    if (name) *name = "Earth 64 null video";
    if (caps) *caps = 0;
    return M64ERR_SUCCESS;
}
EXPORT int CALL InitiateGFX(GFX_INFO info) { sGfx = info; return 1; }
EXPORT int CALL RomOpen(void) { return 1; }
EXPORT void CALL RomClosed(void) {}
EXPORT void CALL ChangeWindow(void) {}
EXPORT void CALL MoveScreen(int x, int y) { (void) x; (void) y; }
EXPORT void CALL ProcessDList(void) {
    /* the RDP's full sync: MI_INTR_DP */
    *sGfx.MI_INTR_REG |= 0x20;
    sGfx.CheckInterrupts();
}
EXPORT void CALL ProcessRDPList(void) {
    *sGfx.DPC_START_REG = *sGfx.DPC_CURRENT_REG = *sGfx.DPC_END_REG;
}
EXPORT void CALL ShowCFB(void) {}
EXPORT void CALL UpdateScreen(void) { if (sRender) sRender(1); }
EXPORT void CALL ViStatusChanged(void) {}
EXPORT void CALL ViWidthChanged(void) {}
EXPORT void CALL ReadScreen2(void *dest, int *width, int *height, int front) {
    /* (the core passes its caller's buffer without its size: leave it as it is, black) */
    (void) dest; (void) front;
    if (width) *width = 640;
    if (height) *height = 480;
}
EXPORT void CALL SetRenderingCallback(void (*callback)(int)) { sRender = callback; }
EXPORT void CALL ResizeVideoOutput(int w, int h) { (void) w; (void) h; }
EXPORT void CALL FBRead(unsigned int addr) { (void) addr; }
EXPORT void CALL FBWrite(unsigned int addr, unsigned int size) { (void) addr; (void) size; }
EXPORT void CALL FBGetFrameBufferInfo(void *p) { (void) p; }
