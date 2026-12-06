#!/bin/bash
# The world suite: fetch the scenes that are missing, then build / shoot / test / time every place and write
# out/world/report.md, report.json, sheets/<id>.jpg, index.jpg. See docs/WORLD_QA.md.
#   SM64_ROM="<Super Mario 64 (USA).z64>" tests/world/run.sh [world.py options] [ids...]
#   e.g. tests/world/run.sh --tier quick                                     (gen + play + fps model, the quick set)
#        tests/world/run.sh --steps gen,shots tokyo_shinjuku open_ocean     (fast look loop, no tests / fps)
cd "$(dirname "$0")/../.."
ids=(); for a in "$@"; do case "$a" in -*) ;; *) [ -n "$prev_opt" ] || ids+=("$a");; esac; prev_opt=; case "$a" in --steps|--jobs|--force|--tier|--ares|--gl-jobs|--ares-jobs|--play-shards) prev_opt=1;; esac; done
tests/world/fetch.sh "${ids[@]}" | grep -v ": cached$"
export E64_ARES_PORT=${E64_ARES_PORT:-9371}
exec ${PYTHON:-python3} tests/world/world.py "$@"
