#!/usr/bin/env bash
# Builds the Earth 64 base ROM from the SM64 decompilation and writes web/base/earth64-base.bps
# (a patch against the Super Mario 64 (USA) ROM) and web/base/base.json.
#
#   E64_ROM=/path/to/sm64.us.z64 base/build.sh
#
# Environment:
#   E64_ROM      the Super Mario 64 (USA) ROM, z64 (sha1 9bef1128717f958171a4afac3ed78ee2bb4e86ce): the
#                decompilation extracts its assets from it; nothing of it lands in this repository
#   E64_DECOMP   a pristine n64decomp/sm64 tree at 9921382a (else the tarball is downloaded)
#   E64_MIPS     the folder with mips64-elf-gcc & co. (else they must be on PATH). The canonical toolchain
#                (base/README.md) is libdragon's: GCC 16.2.0 + binutils 2.45; another one builds a working
#                ROM but not the committed web/base/earth64-base.bps byte for byte (the build warns)
#   E64_WORK     work folder (default out/base: the tree, the build, the ROM)
#   JOBS         make -j (default 6)
#
# What it does: copies the pristine decomp into $E64_WORK/sm64 (a git repo whose first commit is
# the pristine tree), applies base/patches/*.patch (the decomp files Earth 64 changes) and copies
# base/src/earth64/ (Earth 64's own code) into src/earth64/, builds with GCC
# (VERSION=us GRUCODE=f3dex2, the Expansion Pak), then pads the ROM to BLOB_ROM and makes the patch.
# Re-running it rebuilds only what changed.
set -euo pipefail

HERE=$(cd "$(dirname "$0")" && pwd)
ROOT=$(dirname "$HERE")
WORK=${E64_WORK:-$ROOT/out/base}
JOBS=${JOBS:-6}
COMMIT=9921382a68bb0c865e5e45eb594d9c64db59b1af
TARBALL_SHA256=513e114fe66c4b2e0d13b8ce840722c0a29702c28771b54a8b7a8cc01cf6593f
USA_SHA1=9bef1128717f958171a4afac3ed78ee2bb4e86ce

say() { printf '\033[1m[base]\033[0m %s\n' "$*"; }
die() { printf '\033[31m[base] %s\033[0m\n' "$*" >&2; exit 1; }

[ -n "${E64_ROM:-}" ] && [ -f "$E64_ROM" ] || die "set E64_ROM to your Super Mario 64 (USA) .z64"
[ "$(sha1sum "$E64_ROM" | cut -d' ' -f1)" = "$USA_SHA1" ] || die "E64_ROM is not the Super Mario 64 (USA) z64 ROM"
if [ -n "${E64_MIPS:-}" ]; then export PATH="$E64_MIPS:$PATH"; fi
command -v mips64-elf-gcc >/dev/null || die "no mips64-elf-gcc (set E64_MIPS to its bin folder)"

# ---- the toolchain: recorded in base.json (base/tools/toolchain.mjs); one that differs from the committed
# base.json's is a loud warning: the bps is reproducible byte for byte only with the same compiler/assembler/linker
E64_TOOLCHAIN=$(node "$HERE/tools/toolchain.mjs")
export E64_TOOLCHAIN
# (against the committed base.json, not one a local build has rewritten)
TC_REF=$(mktemp)
git -C "$ROOT" show HEAD:web/base/base.json > "$TC_REF" 2>/dev/null || cp "$ROOT/web/base/base.json" "$TC_REF" 2>/dev/null || true
TC_DIFF=$(node "$HERE/tools/toolchain.mjs" --compare "$TC_REF")
rm -f "$TC_REF"
warn_toolchain() {
  [ -n "$TC_DIFF" ] || return 0
  printf '\033[1;31m%s\033[0m\n' "[base] ==========================================================================" \
    "[base] WARNING: not the toolchain the committed web/base/base.json was built with:" >&2
  printf '%s\n' "$TC_DIFF" | while read -r l; do printf '\033[1;31m[base]   %s\033[0m\n' "$l" >&2; done
  printf '\033[1;31m%s\033[0m\n' "[base] The ROM works, but web/base/earth64-base.bps will not match a canonical build byte" \
    "[base] for byte. Build with the canonical toolchain (base/README.md) before committing web/base." \
    "[base] ==========================================================================" >&2
}
warn_toolchain
mkdir -p "$WORK"

# ---- the pristine decomp ---------------------------------------------------------------------
PRISTINE=$WORK/pristine
if [ ! -f "$PRISTINE/.e64-pristine" ]; then
  rm -rf "$PRISTINE"
  if [ -n "${E64_DECOMP:-}" ]; then
    say "copying the decomp from $E64_DECOMP"
    mkdir -p "$PRISTINE" && cp -a "$E64_DECOMP"/. "$PRISTINE"/
    rm -rf "$PRISTINE/.git" "$PRISTINE/build" "$PRISTINE"/baserom.*.z64
  else
    say "downloading the decomp ($COMMIT)"
    mkdir -p "$WORK/download"
    TGZ=$WORK/download/sm64-$COMMIT.tar.gz
    [ -f "$TGZ" ] || curl -fL -o "$TGZ" "https://codeload.github.com/n64decomp/sm64/tar.gz/$COMMIT"
    [ "$(sha256sum "$TGZ" | cut -d' ' -f1)" = "$TARBALL_SHA256" ] || die "the decomp download is damaged"
    mkdir -p "$PRISTINE" && tar -xzf "$TGZ" -C "$PRISTINE" --strip-components=1
  fi
  touch "$PRISTINE/.e64-pristine"
fi

# ---- the work tree: pristine + patches + our sources -------------------------------------------
TREE=$WORK/sm64
GIT="git -C $TREE -c user.name=earth64 -c user.email=earth64@localhost"
if [ ! -d "$TREE/.git" ]; then
  say "making the work tree"
  rm -rf "$TREE" && mkdir -p "$TREE" && cp -a "$PRISTINE"/. "$TREE"/ && rm -f "$TREE/.e64-pristine"
  $GIT init -q && $GIT add -A && $GIT commit -qm "n64decomp/sm64 $COMMIT (pristine)"
fi
BASE=$($GIT rev-list --max-parents=0 HEAD)
# every file a patch touches goes back to pristine first, then the patches; files that end up the
# same as before keep their time stamps (make rebuilds only what changed)
STAGE=$WORK/stage
rm -rf "$STAGE" && mkdir -p "$STAGE"
for p in "$HERE"/patches/*.patch; do
  for f in $(grep '^+++ b/' "$p" | sed 's#^+++ b/##'); do
    mkdir -p "$STAGE/$(dirname "$f")"
    cp "$PRISTINE/$f" "$STAGE/$f"
  done
done
for p in "$HERE"/patches/*.patch; do
  patch -s -p1 -d "$STAGE" --no-backup-if-mismatch < "$p" || die "patch failed: $(basename "$p")"
done
# files patched before but not any more: back to pristine
for f in $($GIT diff --name-only "$BASE" -- . ':!src/earth64' ':!baserom.us.z64' 2>/dev/null); do
  [ -f "$STAGE/$f" ] || { mkdir -p "$STAGE/$(dirname "$f")"; cp "$PRISTINE/$f" "$STAGE/$f"; }
done
(cd "$STAGE" && find . -type f) | while read -r f; do
  cmp -s "$STAGE/$f" "$TREE/$f" || cp "$STAGE/$f" "$TREE/$f"
done
mkdir -p "$TREE/src/earth64"
rsync -rc --delete "$HERE/src/earth64/" "$TREE/src/earth64/"
cp "$E64_ROM" "$TREE/baserom.us.z64"

# ---- build -------------------------------------------------------------------------------------
if [ ! -x "$TREE/tools/armips" ]; then
  say "building the decomp's tools"
  make -C "$TREE/tools" -j"$JOBS" > "$WORK/tools.log" 2>&1 || { tail -20 "$WORK/tools.log"; die "the tools did not build (log: $WORK/tools.log)"; }
fi
say "building the ROM (make -j$JOBS)"
make -C "$TREE" -j"$JOBS" VERSION=us COMPILER=gcc GRUCODE=f3dex2 COMPARE=0 CROSS=mips64-elf- > "$WORK/build.log" 2>&1 \
  || { grep -n "error" "$WORK/build.log" | head -20; die "the ROM did not build (log: $WORK/build.log)"; }
ELF=$TREE/build/us/sm64.us.elf
ROM=$TREE/build/us/sm64.us.z64
mips64-elf-nm "$ELF" > "$WORK/symbols.txt"
MAINEND=$(grep ' _mainSegmentRomEnd$' "$WORK/symbols.txt" | cut -d' ' -f1)
[ $((16#$MAINEND)) -lt $((0x100000)) ] || die "the main segment is over 1 MB (IPL3 copies only that much)"
cp "$ROM" "$WORK/earth64-base.z64"
cp "$ELF" "$WORK/earth64-base.elf"

# ---- the patch and its description ------------------------------------------------------------
say "making the patch"
node "$HERE/tools/make_base.mjs" "$E64_ROM" "$ROM" "$WORK/symbols.txt" "$ROOT/web/base"
warn_toolchain
say "done: web/base/earth64-base.bps, web/base/base.json (ROM $WORK/earth64-base.z64, ELF $WORK/earth64-base.elf)"
