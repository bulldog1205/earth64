#!/bin/bash
# The perf yardstick: game fps at 8 views (spawn x4 + ground probes) of every fixture in
#   mupen64plus HLE + Glide64mk2, mupen64plus HLE + GLideN64 (if built), ares (cycle-accurate RSP).
# Targets: 30 in mupen everywhere; ares >= 25 typical.
#   SM64_ROM="<Super Mario 64 (USA).z64>" tests/n64/emu/fps_all.sh [scene ...]
# Env: E64_ARES_PORT (default 9341), GLIDEN64 (the plugin .so), NO_ARES=1, NO_BUILD=1 (reuse out/roms/<scene>.z64)
# Results: out/roms/<scene>.fps.json and a table on stdout.
set -e
cd "$(dirname "$0")/../../.."
scenes=${*:-stephansplatz manhattan_midtown hallstatt hamburg_speicherstadt rome_tiles}
PY=${PYTHON:-python3}
GLIDEN64=${GLIDEN64:-$HOME/.local/src/n64plugins/GLideN64/build/plugin/Release/mupen64plus-video-GLideN64.so}
export E64_ARES_PORT=${E64_ARES_PORT:-9341}
run() { systemd-run --user --scope --slice=earth64.slice -p MemoryMax=4G -q -- "$@"; }
for s in $scenes; do
  if [ -z "$NO_BUILD" ]; then run tests/n64/emu/mkrom.sh "$s" --quiet | tail -1; fi
  node tests/n64/emu/probes.mjs "out/roms/$s.z64" > "out/roms/$s.probes.json"
  rom=out/roms/$s.z64
  (cd tests/n64/emu && timeout 900 bash -c "$(declare -f run); run $PY mupen_fps.py ../../../$rom 8" 2>/dev/null | tail -1) > out/roms/$s.fps_glide64.json || true
  if [ -f "$GLIDEN64" ]; then
    (cd tests/n64/emu && M64_GFX=$GLIDEN64 timeout 900 bash -c "$(declare -f run); run $PY mupen_fps.py ../../../$rom 8" 2>/dev/null | tail -1) > out/roms/$s.fps_gliden64.json || true
  fi
  if [ -z "$NO_ARES" ]; then
    timeout 900 bash -c "$(declare -f run); run $PY tests/n64/emu/ares_fps.py $rom 8" 2>/dev/null | tail -1 > out/roms/$s.fps_ares.json || true
  fi
done
$PY - $scenes <<'EOF'
import json, os, sys
print("%-24s %-22s %-22s %-14s" % ("scene", "mupen Glide64 mean/min", "mupen GLideN64 mean/min", "ares mean/min"))
for s in sys.argv[1:]:
    row = []
    for k in ("glide64", "gliden64", "ares"):
        p = "out/roms/%s.fps_%s.json" % (s, k)
        try:
            d = json.load(open(p))
            row.append("%.1f / %.1f" % (d["mean"], d["min"]) + (" (host >= %d VI/s)" % d["hostMin"] if "hostMin" in d else ""))
        except Exception:
            row.append("-")
    print("%-24s %-22s %-22s %-14s" % (s, *row))
EOF
