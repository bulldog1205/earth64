#!/bin/sh
# Builds tests/n64/emu/nullvideo.so (the headless video plugin, see nullvideo.c) against the mupen64plus API headers.
#   M64_BUNDLE: the mupen64plus bundle with api/ (default ~/.local/src/mupen64plus-bundle-linux64-2.6.0)
cd "$(dirname "$0")" || exit 1
API="${M64_BUNDLE:-$HOME/.local/src/mupen64plus-bundle-linux64-2.6.0}/api"
cc -O2 -shared -fPIC -Wall -I"$API" -o nullvideo.so.tmp.$$ nullvideo.c && mv nullvideo.so.tmp.$$ nullvideo.so
