#!/bin/bash
# ares fps of a fixture built with extra generate.mjs options (same probe views as the fixture's own ROM).
#   SM64_ROM=... tests/n64/fps_variant.sh <scene> <variant> [generate.mjs options]
cd "$(dirname "$0")/../.."
s=$1; v=$2; shift 2
PY=${PYTHON:-python3}
run() { systemd-run --user --scope --slice=earth64.slice -p MemoryMax=4G -q -- "$@"; }
mkdir -p out/roms/base_snap/$s
flock /tmp/earth64-build.lock cp web/base/earth64-base.bps web/base/base.json out/base/earth64-base.elf out/roms/base_snap/$s/
run node tools/generate.mjs --scene out/scenes/$s --rom "${SM64_ROM:?}" --out out/roms/${s}_$v.z64 --blob out/roms/${s}_$v.blob --base-dir out/roms/base_snap/$s --quiet "$@" | tail -1
cp out/roms/base_snap/$s/earth64-base.elf out/roms/${s}_$v.elf
[ -f out/roms/$s.probes.json ] || node tests/n64/emu/probes.mjs out/roms/$s.z64 > out/roms/$s.probes.json
timeout 600 bash -c "$(declare -f run); run $PY tests/n64/emu/ares_fps.py out/roms/${s}_$v.z64 ${VIEWS:-8} out/roms/$s.probes.json" 2>/dev/null | tail -1 | $PY -c "import json,sys; d=json.load(sys.stdin); print('$v', [v['fps'] for v in d['views']])"
