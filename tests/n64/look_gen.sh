#!/bin/bash
# Build a fixture's ROM + blob (timed) and its software preview, inside the memory slice.
#   SM64_ROM=... tests/n64/look_gen.sh <scene> <tag>     -> out/roms/<scene>.z64, out/preview/<scene>_<tag>/
cd "$(dirname "$0")/../.."
name=$1; tag=${2:-cur}
run() { systemd-run --user --scope --slice=earth64.slice -p MemoryMax=4G -q -- "$@"; }
t0=$(date +%s.%N)
run tests/n64/emu/mkrom.sh "$name" > "out/roms/$name.gen.log" 2>&1 || { tail -20 "out/roms/$name.gen.log"; exit 1; }
t1=$(date +%s.%N)
grep -iE "^  (ground|terrain|buildings|trees|props|water)|blobBytes|ramUse|triangles |textureBytes|wrote" "out/roms/$name.gen.log"
echo "generate: $(echo "$t1 - $t0" | bc) s"
run node tests/n64/preview.mjs "out/roms/$name.blob" "out/preview/${name}_$tag" | head -1
