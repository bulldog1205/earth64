#!/bin/bash
# Streaming stress test: Mario carried across the whole map at car speed in mupen64plus (stream_stress.py), twice:
#   1. the scene as generated: near chunks may wait for their page at most 2 frames, in <= 1 % of the frames
#   2. 4x the ground texels (far more texture data than RAM: ~16 MB of pages, and only a ~1.7 MB cache because the
#      finer ground also doubles the collision): no crash, 30 fps, near chunks wait at most 15 frames, <= 6 % of frames
# then the fps of the 4x ROM in ares.
#   SM64_ROM="<Super Mario 64 (USA).z64>" tests/n64/emu/stream_stress.sh [scene] [--no-ares]
# Results: out/shots/<scene>_stress{1,4}/stress.json (+ screenshots), out/roms/<scene>_stress4.ares.json
set -e
cd "$(dirname "$0")/../../.."
scene=${1:-hamburg_speicherstadt}
PY=${PYTHON:-python3}
run() { systemd-run --user --scope --slice=earth64.slice -p MemoryMax=4G -q -- "$@"; }
fail=0
for k in 1 4; do
  name=${scene}_stress$k
  mkdir -p out/roms/base_snap/$name out/shots
  flock /tmp/earth64-build.lock cp web/base/earth64-base.bps web/base/base.json out/base/earth64-base.elf out/roms/base_snap/$name/
  run node tools/generate.mjs --scene out/scenes/$scene --rom "${SM64_ROM:?set SM64_ROM}" --out out/roms/$name.z64 --base-dir out/roms/base_snap/$name --tex-scale $k --quiet | grep -E "imageBytes|ramUse|wrote"
  cp out/roms/base_snap/$name/earth64-base.elf out/roms/$name.elf
  node tests/n64/emu/probes.mjs out/roms/$name.z64 > out/roms/$name.probes.json
  if [ $k = 1 ]; then lim="2 0.01"; else lim="15 0.06"; fi
  echo "== $name"
  (cd tests/n64/emu && timeout 1200 bash -c "$(declare -f run); run $PY stream_stress.py ../../../out/roms/$name.z64 ../../../out/shots/${name} 90 $lim" 2>&1 | grep -E "^(PASS|FAIL|RESULT)") > out/shots/$name.log || true
  cat out/shots/$name.log
  grep -q "RESULT PASS" out/shots/$name.log || fail=1
done
if [ "$2" != "--no-ares" ]; then
  name=${scene}_stress4
  E64_ARES_PORT=${E64_ARES_PORT:-9341} timeout 600 bash -c "$(declare -f run); run $PY tests/n64/emu/ares_fps.py out/roms/$name.z64 8" | tail -1 > out/roms/$name.ares.json
  $PY -c "import json; d=json.load(open('out/roms/$name.ares.json')); print('ares fps ($name): mean', d['mean'], 'min', d['min'])"
fi
exit $fail
