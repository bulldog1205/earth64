"""N64 ROM helpers: the boot code's checksum (CIC-NUS-6102, as SM64 uses)."""
import struct


def crc6102(rom):
    seed = 0xF8CA4DDC
    t1 = t2 = t3 = t4 = t5 = t6 = seed
    M = 0xFFFFFFFF
    data = rom[0x1000:0x101000]
    words = struct.unpack(">%dI" % (len(data) // 4), data)
    for d in words:
        if (t6 + d) & M < t6:
            t4 = (t4 + 1) & M
        t6 = (t6 + d) & M
        t3 ^= d
        r = ((d << (d & 0x1F)) | (d >> (32 - (d & 0x1F)))) & M if d & 0x1F else d
        t5 = (t5 + r) & M
        if t2 > d:
            t2 ^= r
        else:
            t2 ^= t6 ^ d
        t1 = (t1 + (t5 ^ d)) & M
    return (t6 ^ t4 ^ t3) & M, (t5 ^ t2 ^ t1) & M


def fix_crc(rom):
    c1, c2 = crc6102(rom)
    rom[0x10:0x18] = struct.pack(">II", c1, c2)
    return rom
