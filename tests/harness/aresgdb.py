"""Talks to ares's GDB server (DebugServer) to look into a running N64 game: read and write memory, read the
picture the VI shows (the frame buffer it points at), pause and go on. For tests without a screen grab.

    g = Gdb(9177); w, h, rgb = g.frame(); g.png("shot.png")"""
import socket
import struct
import time
import zlib

VI = 0xFFFFFFFFA4400000  # VI registers (KSEG1)


class Gdb:
    def __init__(self, port=9177, host="127.0.0.1", timeout=10):
        for _ in range(100):
            try:
                self.s = socket.create_connection((host, port), timeout=timeout)
                break
            except OSError:
                time.sleep(0.1)
        else:
            raise RuntimeError("no GDB server on port %d" % port)
        self.buf = b""
        self.s.sendall(b"+")
        self.cmd("?")          # (ares halts the CPU while a client is connected and stopped)
        self.running = False

    # ---- packets
    def _send(self, data):
        pkt = b"$" + data + b"#" + b"%02x" % (sum(data) & 0xFF)
        self.s.sendall(pkt)

    def _recv(self):
        while True:
            i = self.buf.find(b"$")
            j = self.buf.find(b"#", i + 1) if i >= 0 else -1
            if i >= 0 and j >= 0 and len(self.buf) >= j + 3:
                data = self.buf[i + 1:j]
                self.buf = self.buf[j + 3:]
                self.s.sendall(b"+")
                return data
            chunk = self.s.recv(1 << 16)
            if not chunk:
                raise RuntimeError("GDB server closed the connection")
            self.buf += chunk

    def cmd(self, data):
        if isinstance(data, str):
            data = data.encode()
        self._send(data)
        while True:
            r = self._recv()
            if data[:1] in b"mM" and r[:1] in (b"T", b"S"):
                continue                      # (a late stop reply: memory replies are hex or OK/Exx)
            if r != b"" or data[:1] not in b"mM":
                return r

    # ---- control
    def pause(self):
        if self.running:
            self.s.sendall(b"\x03")
            while self._recv()[:1] not in (b"S", b"T"):   # (ares may answer "c" with OK first)
                pass
            self.running = False

    def go(self):
        self._send(b"c")
        self.running = True

    def detach(self):
        """let the game run on freely (ares stops at every interrupt while a client is attached and continuing)"""
        try:
            self.cmd("D")
        except RuntimeError:
            pass
        self.s.close()

    # ---- memory (virtual addresses; KSEG0/1 are sign-extended to 64 bits)
    @staticmethod
    def _a(addr):
        if addr < 0x100000000 and addr & 0x80000000:
            addr |= 0xFFFFFFFF00000000
        return addr

    def read(self, addr, n):
        out = b""
        addr = self._a(addr)
        while n > 0:
            k = min(n, 0x800)
            r = self.cmd("m%x,%x" % (addr, k))
            if len(r) != 2 * k:   # (an error is "Exx"; data may start with E too)
                raise RuntimeError("read %x: %r" % (addr, r[:20]))
            out += bytes.fromhex(r.decode())
            addr += k
            n -= k
        return out

    def write(self, addr, data):
        r = self.cmd(b"M%x,%x:" % (self._a(addr), len(data)) + data.hex().encode())
        if r != b"OK":
            raise RuntimeError("write %x: %r" % (addr, r))

    def u32(self, addr):
        return struct.unpack(">I", self.read(addr, 4))[0]

    # ---- the picture
    def frame(self):
        """(width, height, RGB bytes) of the frame buffer the VI shows (16 or 32 bit)"""
        ctrl, origin, width = self.u32(VI), self.u32(VI + 4) & 0xFFFFFF, self.u32(VI + 8) & 0xFFF
        xscale = self.u32(VI + 0x30) & 0xFFF
        yscale = self.u32(VI + 0x34) & 0xFFF
        vstart = self.u32(VI + 0x28)
        h = ((vstart & 0x3FF) - ((vstart >> 16) & 0x3FF)) // 2 * yscale // 0x400
        w = width
        bpp = 4 if ctrl & 3 == 3 else 2
        h = max(1, min(h, 480))
        data = self.read(0x80000000 | origin, w * h * bpp)
        px = bytearray(w * h * 3)
        if bpp == 2:
            for i in range(w * h):
                v = (data[2 * i] << 8) | data[2 * i + 1]
                px[3 * i] = ((v >> 11) & 31) * 255 // 31
                px[3 * i + 1] = ((v >> 6) & 31) * 255 // 31
                px[3 * i + 2] = ((v >> 1) & 31) * 255 // 31
        else:
            for i in range(w * h):
                px[3 * i:3 * i + 3] = data[4 * i:4 * i + 3]
        return w, h, bytes(px)

    def png(self, path, scale=2):
        w, h, px = self.frame()
        rows = []
        for y in range(h):
            row = px[y * w * 3:(y + 1) * w * 3]
            if scale != 1:
                row = b"".join(row[i:i + 3] * scale for i in range(0, len(row), 3))
            rows += [b"\0" + row] * scale
        chunk = lambda t, d: struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xFFFFFFFF)
        with open(path, "wb") as fh:
            fh.write(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w * scale, h * scale, 8, 2, 0, 0, 0))
                     + chunk(b"IDAT", zlib.compress(b"".join(rows), 6)) + chunk(b"IEND", b""))
        return w, h


def wait_intro(port, syms, timeout=90.0):
    """[land2] wait until the game's opening flight is over (gWcIntroState == 2): it plays the same way in every run
    (a function of the frame only), so a tool that starts driving the game after it is frame-exact. ROMs without the
    symbol (builds before it) return at once; builds without the flight (WC_TEST*) report 2 from their first frame."""
    import time as _t
    if "gWcIntroState" not in syms:
        return
    t0 = _t.time()
    while _t.time() - t0 < timeout:
        g = Gdb(port)
        g.pause()
        st = g.u32(syms["gWcIntroState"])
        g.detach()
        if st == 2:
            return
        _t.sleep(0.25)
