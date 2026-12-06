#!/usr/bin/env bash
# In-game prop sheets for a set of world-suite places (docs/knowledge/engineering/props.md): generate each place's ROM
# with the given code tree (default: this checkout), then the prop close-ups and the street views
# (tests/world/prop_shots.py). Outputs: out/props2/<tag>/<id>/{props_sheet.jpg,streets_sheet.jpg,gen.log}.
#   tools/propshots.sh [--code DIR] [--tag TAG] [--no-gen] id...
# Each heavy step runs in its own memory-capped scope (earth64.slice). The ROMs are deleted afterwards (disk).
set -u
ROOT=$(cd "$(dirname "$0")/.." && pwd)
CODE=$ROOT; TAG=after; GEN=1
while [ $# -gt 0 ]; do case $1 in --code) CODE=$2; shift 2;; --tag) TAG=$2; shift 2;; --no-gen) GEN=0; shift;; *) break;; esac; done
PY=${PY:-python3}
SM64=${SM64_ROM:-${E64_ROM:?set E64_ROM to your Super Mario 64 (USA) ROM}}
cd "$ROOT"
run() { systemd-run --user --scope --quiet --slice=earth64.slice -p MemoryMax=4G "$@"; }
for id in "$@"; do
  scene=$(python3 -c "import json,sys; p=[p for p in json.load(open('tests/world/places.json'))['places'] if p['id']=='$id'][0]; print(p.get('scene') or 'out/scenes/world/'+p['id'])")
  d=out/props2/$TAG/$id; mkdir -p "$d"
  if [ $GEN = 1 ] || [ ! -f "$d/rom.z64" ]; then
    t0=$(date +%s.%N)
    (cd "$CODE" && run node tools/generate.mjs --scene "$ROOT/$scene" --rom "$SM64" --out "$ROOT/$d/rom.z64" --base-dir "$ROOT/out/world/_base" --bps none --props-json "$ROOT/$d/props.json") > "$d/gen.log" 2>&1
    echo "$id gen $(python3 -c "print(round($(date +%s.%N)-$t0,1))") s: $(grep -E '^  propkit|wrote' "$d/gen.log" | tr '\n' ' ')"
  fi
  [ -f "$d/rom.z64" ] || { echo "$id: no ROM"; continue; }
  cp out/world/_base/earth64-base.elf "$d/rom.elf" 2>/dev/null
  [ "${STREETS_ONLY:-0}" = 1 ] || E64_FAST=1 run "$PY" tests/world/prop_shots.py "$d/rom.z64" "$d/props.json" "$d" --n 16 --tag "$TAG $id" > "$d/props.log" 2>&1
  E64_FAST=1 run "$PY" tests/world/prop_shots.py "$d/rom.z64" "$d/props.json" "$d" --street 8 --tag "$TAG $id" > "$d/street.log" 2>&1
  tail -1 "$d/street.log"
  [ "${KEEP_ROM:-0}" = 1 ] || rm -f "$d"/rom.z64 "$d"/rom.elf; rm -f "$d"/*.png
done
