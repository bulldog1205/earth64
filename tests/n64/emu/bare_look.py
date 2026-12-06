"""Boot a ROM without a blob (the base's built-in fallback level) and take a screenshot of Mario."""
import os, sys, json
from e64lib import *
ROM, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
def script(h):
    yield from boot(h)
    print(json.dumps(dict(state=e64_state(h), mario=mario_pos(h))))
    h.screenshot(os.path.join(OUT, "spawn.png"))
    h.stop()
h = Harness(ROM); h.on_stall = dump_state; h.run(script)
