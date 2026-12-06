#!/bin/sh
# Builds tests/harness/scriptinput.so (the input plugin the harness drives, see scriptinput.c) against the
# mupen64plus API headers.
#   M64_BUNDLE: the mupen64plus bundle with api/ (default ~/.local/src/mupen64plus-bundle-linux64-2.6.0)
cd "$(dirname "$0")" || exit 1
API="${M64_BUNDLE:-$HOME/.local/src/mupen64plus-bundle-linux64-2.6.0}/api"
cc -O2 -shared -fPIC -Wall -I"$API" -o scriptinput.so scriptinput.c
