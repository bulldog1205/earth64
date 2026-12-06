#!/bin/bash
# Everything for one scene: build the ROM (with the base's ELF next to it), probes, the gameplay test in
# mupen64plus (Glide64 HLE by default; M64_GFX / M64_RSP pick others), the fps in ares.
#   SM64_ROM="<Super Mario 64 (USA).z64>" tests/n64/emu/run_scene.sh <scene-name> [--no-ares]
# Results: out/shots/<name>_play/result.json (+ screenshots), out/roms/<name>.ares.json
set -e
cd "$(dirname "$0")/../../.."
name=$1
PY=${PYTHON:-python3}
run() { systemd-run --user --scope --slice=earth64.slice -p MemoryMax=4G -q -- "$@"; }
run tests/n64/emu/mkrom.sh "$name" --quiet | tail -1
node tests/n64/emu/probes.mjs "out/roms/$name.z64" > "out/roms/$name.probes.json"
(cd tests/n64/emu && timeout 900 bash -c "$(declare -f run); run $PY play_test.py ../../../out/roms/$name.z64 ../../../out/shots/${name}_play" > "../../../out/shots/${name}_play.log" 2>&1) || true
$PY - "$name" <<'EOF'
import json, sys
r = json.load(open("out/shots/%s_play/result.json" % sys.argv[1]))
print("play:", r["summary"], "car moved", r["car"].get("moved"), "star", r["star"].get("got"))
EOF
if [ "$2" != "--no-ares" ]; then
  timeout 600 bash -c "$(declare -f run); run $PY tests/n64/emu/ares_fps.py out/roms/$name.z64 8" | tail -1 > "out/roms/$name.ares.json"
  $PY -c "import json; d=json.load(open('out/roms/$name.ares.json')); print('ares fps: mean', d['mean'], 'min', d['min'])"
fi
