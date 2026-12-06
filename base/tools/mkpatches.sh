#!/usr/bin/env bash
# Writes base/patches/ from a decomp work tree whose pristine state is its first git commit
# (out/base/sm64 after build.sh, or a dev tree): one readable patch per changed decomp file.
# usage: base/tools/mkpatches.sh TREE
set -euo pipefail
TREE=$1
HERE=$(cd "$(dirname "$0")/.." && pwd)
cd "$TREE"
BASE=$(git rev-list --max-parents=0 HEAD)
rm -f "$HERE"/patches/*.patch
for f in $(git diff --name-only "$BASE" -- . ':!src/earth64' ':!baserom.us.z64'); do
  name=$(echo "$f" | sed 's#/#__#g')
  git diff --no-color "$BASE" -- "$f" > "$HERE/patches/$name.patch"
done
ls "$HERE/patches"
