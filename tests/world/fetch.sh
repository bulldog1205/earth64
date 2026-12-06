#!/bin/bash
# Fetch the world suite's scenes (tests/world/places.json) into out/scenes/world/<id>.
#   tests/world/fetch.sh [--force] [ids...]      (EARTH64_CACHE = the download cache, default out/cache)
# Skips places whose scene.json exists (unless --force). Modest parallelism (JOBS, default 3) to be polite
# to the tile servers; every fetch runs inside the memory slice. Logs: out/world/<id>/fetch.log
cd "$(dirname "$0")/../.."
force=
if [ "$1" = "--force" ]; then force=1; shift; fi
JOBS=${JOBS:-3}
ids=$(node -e '
const P = require("./tests/world/places.json").places, want = process.argv.slice(1);
for (const p of P) if (!p.fixture && (!want.length || want.includes(p.id))) {
  const h = p.size / 2, dl = h / 111320, dw = h / (111320 * Math.cos(p.lat * Math.PI / 180));
  const r = (v) => v.toFixed(6);
  console.log([p.id, [r(p.lat - dl), r(p.lon - dw), r(p.lat + dl), r(p.lon + dw)].join(","), p.name.replace(/[^A-Za-z0-9 ,.-]/g, "").slice(0, 31).replace(/ /g, "_")].join("|"));
}' -- "$@")
one() {
  IFS='|' read -r id bbox name <<< "$1"
  out=out/scenes/world/$id
  mkdir -p out/world/$id
  if [ -z "$force" ] && [ -f "$out/scene.json" ]; then echo "$id: cached"; return; fi
  t0=$(date +%s)
  systemd-run --user --scope --slice=earth64.slice -p MemoryMax=3G -q -- \
    timeout 600 node tools/fetch_scene.mjs --tree-wait 60000 --bbox "$bbox" --name "${name//_/ }" --out "$out" > out/world/$id/fetch.log 2>&1
  rc=$?
  echo "$id: rc $rc, $(( $(date +%s) - t0 )) s: $(grep -E '^wrote|rror' out/world/$id/fetch.log | tail -1 | cut -c1-200)"
}
export -f one; export force
printf '%s\n' $ids | xargs -P "$JOBS" -I{} bash -c 'one "$@"' _ {}
