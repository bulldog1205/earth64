#!/bin/bash
# Every fixture: ROM + preview, ares screenshots (street level + over the roofs), ares fps.
#   SM64_ROM=... tests/n64/look_all.sh <tag> [scenes...]   -> out/look/ground/<tag>/<scene>/, summary.txt
cd "$(dirname "$0")/../.."
tag=$1; shift
scenes=${*:-stephansplatz manhattan_midtown hallstatt hamburg_speicherstadt rome_tiles}
PY=${PYTHON:-python3}
run() { systemd-run --user --scope --slice=earth64.slice -p MemoryMax=4G -q -- "$@"; }
mkdir -p out/look/ground/$tag
sum=out/look/ground/$tag/summary.txt
: > $sum
for s in $scenes; do
  d=out/look/ground/$tag/$s
  mkdir -p $d
  t0=$(date +%s%N)
  tests/n64/look_gen.sh $s $tag > $d/gen.txt 2>&1
  t1=$(date +%s%N)
  cp out/preview/${s}_$tag/*.png $d/ 2>/dev/null
  node tests/n64/emu/probes.mjs out/roms/$s.z64 > out/roms/$s.probes.json
  timeout 600 bash -c "$(declare -f run); run $PY tests/n64/emu/ares_look.py out/roms/$s.z64 $d 0" > /dev/null 2>&1
  timeout 600 bash -c "$(declare -f run); run $PY tests/n64/emu/ares_fps.py out/roms/$s.z64 8" 2>/dev/null | tail -1 > $d/ares_fps.json
  for k in 4 5 6 7; do cp out/roms/ares_${s}_$k.png $d/probe_$k.png 2>/dev/null; done
  fps=$($PY -c "import json; d=json.load(open('$d/ares_fps.json')); f=sorted(v['fps'] for v in d['views'] if 0 < v['fps'] < 100); print('fps min', f[0], 'median', f[len(f)//2], [v['fps'] for v in d['views']])" 2>/dev/null)
  ram=$(grep -E "ramUse" $d/gen.txt | awk '{print $2}')
  tris=$(grep -E "^  triangles " $d/gen.txt | awk '{print $2}')
  gen=$(grep -oE "in [0-9.]+ s" $d/gen.txt | tail -1)
  echo "$s: $fps, ram $ram, triangles $tris, generate $gen (wall $(( (t1 - t0) / 1000000 )) ms)" | tee -a $sum
done
