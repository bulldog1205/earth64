#!/bin/bash
# ROM + in-game shots (mupen64plus) + a comparison sheet (satellite | shots) for world places.
#   SM64_ROM=... tests/n64/nature_sheet.sh <tag> <scene> [scene...]     (scene: e.g. world/zermatt)
#   -> out/look/nature/<tag>/<id>.png, out/look/nature/<tag>/<id>/ (shots), summary.txt (gen time, fps)
cd "$(dirname "$0")/../.."
tag=$1; shift
PY=${PYTHON:-python3}
run() { systemd-run --user --scope --slice=earth64.slice -p MemoryMax=4G -q -- "$@"; }
mkdir -p out/look/nature/$tag
for s in "$@"; do
  id=$(basename $s)
  d=out/look/nature/$tag/$id
  mkdir -p $d out/roms/$(dirname $s)
  t0=$(date +%s%N)
  run tests/n64/emu/mkrom.sh $s ${GEN_OPTS:-} > $d/gen.txt 2>&1 || { echo "$id: GENERATE FAILED"; tail -5 $d/gen.txt; continue; }
  t1=$(date +%s%N)
  node tests/n64/look_views.mjs out/roms/$s.z64 6 > out/roms/$s.views.json
  fps=$(cd tests/n64/emu && timeout 600 bash -c "$(declare -f run); run $PY look_shots.py ../../../out/roms/$s.z64 ../../../$d" 2>/dev/null | tail -1)
  $PY tests/n64/nature_sheet.py out/scenes/$s $d out/look/nature/$tag/$id.png
  f=$($PY -c "import json,sys; d=json.loads(sys.argv[1]); v=sorted(x['fps'] for x in d.values()); print('fps min', v[0], 'median', v[len(v)//2])" "$fps" 2>/dev/null)
  echo "$id: generate $(( (t1 - t0) / 1000000 )) ms, $f" | tee -a out/look/nature/$tag/summary.txt
done
