#!/bin/bash
# Build a test ROM from a scene with the current base, and keep the base's ELF next to it (symbols for
# the harness), taken together under the base build lock so they match.
#   tests/n64/emu/mkrom.sh <scene-name> [generate.mjs options]
set -e
cd "$(dirname "$0")/../../.."
name=$1; shift
mkdir -p out/roms out/roms/base_snap
snap=out/roms/base_snap/$name
mkdir -p $snap
flock /tmp/earth64-build.lock cp web/base/earth64-base.bps web/base/base.json out/base/earth64-base.elf $snap/
node tools/generate.mjs --scene out/scenes/$name --rom "${SM64_ROM:?set SM64_ROM}" --out out/roms/$name.z64 --blob out/roms/$name.blob --base-dir $snap "$@"
cp $snap/earth64-base.elf out/roms/$name.elf
