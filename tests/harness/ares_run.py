"""Runs a ROM in ares with no window to look at: on a private headless compositor (kwin_wayland --virtual), with
no video, audio or input driver, reading the game's debug output (IS-Viewer, on ares's stdout) and taking
screenshots through ares's GDB server (tools/aresgdb.py) - so it needs no X server, Xvfb or xdotool.

    python3 tools/ares_run.py sandbox_test_tour.z64 --until "TEST done" --out shots/tour [--seconds 600]
    python3 tools/ares_run.py sandbox.z64 --seconds 30 --at 10,20,30 --out shots/boot

A "SHOT name" line from the game (src/testplay.c) saves shots/<name>.png from the frame after it; --at takes
shots at seconds after boot. Lines starting TEST, PASS, FAIL, PERF, TOUR, ASSERT, PANIC, SHOT are printed."""
import argparse
import os
import re
import shutil
import subprocess
import sys
import tempfile
import threading
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import aresgdb  # noqa: E402

SETTINGS = """Video
  Driver: None
Audio
  Driver: None
Input
  Driver: None
  Defocus: Allow
General
  NoFilePrompt: true
  ForceInterpreter: {interp}
DebugServer
  Port: {port}
  Enabled: true
  UseIPv4: true
"""


class Ares:
    def __init__(self, rom, port=9177, socket_name="sbx-ares-%d" % os.getpid(), log=None):
        self.port = port
        self.dir = tempfile.mkdtemp(prefix="ares-run-")
        settings = os.path.join(self.dir, "settings.bml")
        with open(settings, "w") as f:
            # ([hang] ARES_INTERP=1: the interpreters instead of the recompilers -- slow, but the RSP's PC reads true)
            f.write(SETTINGS.format(port=port, interp="true" if os.environ.get("ARES_INTERP") else "false"))
        env = dict(os.environ)
        # a compositor of our own with its own Xwayland (ares opens X11 windows; never the user's desktop)
        # (by name AND inode: when the previous run's Xwayland is still tearing down, its socket is in `before`, then
        #  removed, and the new compositor takes the same display number -- by name alone it never looked new)
        def xs():
            out = set()
            if os.path.isdir("/tmp/.X11-unix"):
                for n in os.listdir("/tmp/.X11-unix"):
                    try:
                        out.add((n, os.stat(os.path.join("/tmp/.X11-unix", n)).st_ino))
                    except OSError:
                        pass
            return out
        before = xs()
        self.kwin = subprocess.Popen(["kwin_wayland", "--virtual", "--xwayland", "--socket", socket_name, "--width",
                                      "1024", "--height", "768", "--no-lockscreen", "--no-global-shortcuts"],
                                     stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        new = set()
        for _ in range(600):                   # (60 s: under load from parallel builds 15 s was not enough)
            new = xs() - before
            if new:
                break
            time.sleep(0.1)
        if not new:
            self.kwin.kill()
            raise RuntimeError("the headless compositor started no Xwayland")
        time.sleep(1.5)
        env.update(DISPLAY=":" + sorted(new)[0][0].lstrip("X"), WAYLAND_DISPLAY=socket_name)
        self.proc = subprocess.Popen([os.environ.get("ARES", "ares"), "--settings-file", settings, "--system",
                                      "Nintendo 64", "--no-file-prompt", os.path.abspath(rom)],
                                     stdout=subprocess.PIPE, stderr=subprocess.STDOUT, env=env, cwd=self.dir)
        self.lines = []
        self.log = log
        self.t0 = time.time()
        self.lock = threading.Lock()
        threading.Thread(target=self._read, daemon=True).start()

    def _read(self):
        for raw in self.proc.stdout:
            line = raw.decode(errors="replace").rstrip()
            with self.lock:
                self.lines.append(line)
            if self.log:
                self.log.write(line + "\n")
                self.log.flush()

    def shot(self, path, scale=2):
        g = aresgdb.Gdb(self.port)
        try:
            return g.png(path, scale)
        finally:
            g.detach()

    def close(self):
        self.proc.kill()
        self.proc.wait()
        if self.kwin:
            self.kwin.terminate()
        shutil.rmtree(self.dir, ignore_errors=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("rom")
    ap.add_argument("--seconds", type=float, default=600)
    ap.add_argument("--until", default=None, help="stop after a line containing this")
    ap.add_argument("--at", default="", help="screenshots at these seconds after boot")
    ap.add_argument("--out", default="shots")
    ap.add_argument("--port", type=int, default=9177)
    ap.add_argument("--log", default=None, help="write the whole output here")
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    log = open(a.log, "w") if a.log else None
    m = Ares(a.rom, a.port, log=log)
    at = sorted(float(s) for s in a.at.split(",") if s)
    seen = 0
    pending = []
    show = re.compile(r"^(TEST|PASS|FAIL|PERF|TOUR|ASSERT|PANIC|SHOT)")
    code = 1
    try:
        while time.time() - m.t0 < a.seconds:
            if m.proc.poll() is not None:
                print("ares exited", m.proc.returncode)
                break
            with m.lock:
                new = m.lines[seen:]
                seen = len(m.lines)
            done = False
            for line in new:
                if show.match(line):
                    print(line, flush=True)
                s = re.match(r"^SHOT (\w+)", line)
                if s:
                    pending.append((time.time() + 0.12, s.group(1)))
                if a.until and a.until in line:
                    done = True
            now = time.time()
            for item in [p for p in pending if p[0] <= now]:
                pending.remove(item)
                try:
                    m.shot(os.path.join(a.out, item[1] + ".png"))
                except Exception as e:  # noqa: BLE001
                    print("screenshot failed:", item[1], e)
            while at and now - m.t0 >= at[0]:
                t = at.pop(0)
                m.shot(os.path.join(a.out, "t%04d.png" % t))
            if done and not pending:
                code = 0
                break
            time.sleep(0.02)
        else:
            code = 0 if not a.until else 2
            if a.until:
                print("timed out before:", a.until)
    finally:
        m.close()
    sys.exit(code)


if __name__ == "__main__":
    main()
