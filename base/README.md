# Earth 64 base ROM (part A)

`base/build.sh` turns the SM64 decompilation (n64decomp/sm64 at 9921382a) + `base/patches/` + `base/src/earth64/`
into `web/base/earth64-base.bps` (a patch against the user's Super Mario 64 (USA) ROM) and `web/base/base.json`.

```sh
E64_ROM="<Super Mario 64 (USA).z64>" E64_MIPS=<toolchain>/bin base/build.sh
```

## The canonical toolchain (byte-exact builds)

The committed `web/base/earth64-base.bps` is reproducible byte for byte only with the same compiler, assembler
and linker. The canonical one is **libdragon's toolchain**:

- package `gcc-toolchain-mips64` version **16.2.0.34909605681** (N64 Brew Community, from
  github.com/DragonMinded/libdragon, the `toolchain-continuous` release), file `gcc-toolchain-mips64-x86_64.deb`,
  sha256 `fac8e6572493a66468b7d45df41b042f90b1a630ec96aa218bd5fb1f320a0a4d`
- = mips64-elf-gcc **16.2.0**, GNU binutils **2.45** (as, ld, objcopy)
- install: `dpkg -i` it (it installs to /opt/libdragon), or unpack it anywhere (`ar x` the .deb, then
  `tar -xzf data.tar.gz`) and point `E64_MIPS` at its `opt/libdragon/bin`

`base/build.sh` records the toolchain it used in `base.json` (`toolchain`: version + sha256 of mips64-elf-gcc, cc1,
as, ld, objcopy; the host cpp and python) and prints a red warning, at the start and at the end, when the
compiler, cc1, assembler or linker differ from the ones the **committed** base.json was built with. A different
toolchain still builds a working ROM (e.g. GCC 14.2 + binutils 2.42 did, with a 7.5 MB byte difference), but
never commit `web/base` from one.

Other inputs are fixed by the tree itself: the pristine decomp (tarball sha256 checked), the USA ROM (sha1
checked), the patches and sources (git). The host's cpp (it preprocesses the linker script and some asm) and
python (asset tools) have not been seen to change the ROM; they are recorded too.

## Rules

- Commit the base sources first, then build from a clean tree (`rm -rf out/base/sm64/build` for a full rebuild),
  then commit `web/base/`: the bps must always match the committed sources.
- Parallel builds are serialised: `flock /tmp/earth64-build.lock base/build.sh`.
- The ELF next to every test ROM (`out/base/earth64-base.elf`) must be from the same build as the bps, or every
  RAM probe of the tests reads the wrong addresses.
