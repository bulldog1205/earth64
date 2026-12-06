#!/bin/bash
# One fixture built with extra generate.mjs options under another name, plus its ares street shots.
#   SM64_ROM=... tests/n64/look_variant.sh <scene> <variant> [generate.mjs options]  -> out/look/ground/var/<scene>_<variant>/
cd "$(dirname "$0")/../.."
s=$1; v=$2; shift 2
PY=${PYTHON:-python3}
run() { systemd-run --user --scope --slice=earth64.slice -p MemoryMax=4G -q -- "$@"; }
d=out/look/ground/var/${s}_$v
mkdir -p $d out/roms/base_snap/$s
flock /tmp/earth64-build.lock cp web/base/earth64-base.bps web/base/base.json out/base/earth64-base.elf out/roms/base_snap/$s/
run node tools/generate.mjs --scene out/scenes/$s --rom "${SM64_ROM:?}" --out out/roms/${s}_$v.z64 --blob out/roms/${s}_$v.blob --base-dir out/roms/base_snap/$s "$@" > $d/gen.txt 2>&1
cp out/roms/base_snap/$s/earth64-base.elf out/roms/${s}_$v.elf
timeout 600 bash -c "$(declare -f run); run $PY tests/n64/emu/ares_look.py out/roms/${s}_$v.z64 $d 0" > /dev/null 2>&1
grep -E "^  (sky|ground):|wrote" $d/gen.txt
