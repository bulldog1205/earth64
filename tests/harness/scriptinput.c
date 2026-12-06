/* Minimal mupen64plus input plugin whose controller state is set from the
 * frontend process via ScriptSetKeys(). Used for automated playtesting. */
#include <string.h>

#define M64P_PLUGIN_PROTOTYPES 1
#include "m64p_types.h"
#include "m64p_plugin.h"

static unsigned int sKeys[4];
static CONTROL *sControls;

EXPORT void CALL ScriptSetKeys(int ctrl, unsigned int value) { sKeys[ctrl & 3] = value; }

EXPORT m64p_error CALL PluginStartup(m64p_dynlib_handle core, void *ctx, void (*dbg)(void *, int, const char *)) {
    (void) core; (void) ctx; (void) dbg;
    return M64ERR_SUCCESS;
}
EXPORT m64p_error CALL PluginShutdown(void) { return M64ERR_SUCCESS; }
EXPORT m64p_error CALL PluginGetVersion(m64p_plugin_type *type, int *ver, int *api, const char **name, int *caps) {
    if (type) *type = M64PLUGIN_INPUT;
    if (ver) *ver = 0x010000;
    if (api) *api = 0x020100;
    if (name) *name = "Script Input";
    if (caps) *caps = 0;
    return M64ERR_SUCCESS;
}
EXPORT void CALL InitiateControllers(CONTROL_INFO info) {
    sControls = info.Controls;
    for (int i = 0; i < 4; i++) {
        sControls[i].Present = (i == 0);
        sControls[i].RawData = 0;
        sControls[i].Plugin = PLUGIN_MEMPAK;
        sControls[i].Type = CONT_TYPE_STANDARD;
    }
    sControls[0].Plugin = PLUGIN_NONE;
}
EXPORT void CALL GetKeys(int ctrl, BUTTONS *keys) { keys->Value = sKeys[ctrl & 3]; }
EXPORT void CALL ControllerCommand(int ctrl, unsigned char *cmd) { (void) ctrl; (void) cmd; }
EXPORT void CALL ReadController(int ctrl, unsigned char *cmd) { (void) ctrl; (void) cmd; }
EXPORT int CALL RomOpen(void) { return 1; }
EXPORT void CALL RomClosed(void) {}
EXPORT void CALL SDL_KeyDown(int mod, int sym) { (void) mod; (void) sym; }
EXPORT void CALL SDL_KeyUp(int mod, int sym) { (void) mod; (void) sym; }
