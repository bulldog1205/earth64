#!/usr/bin/env python3
"""Tiny static server for web/ (used by start.sh / start.bat). Forces correct MIME types, because
some systems map .js to text/plain, which makes browsers refuse the page's modules.
    python3 serve.py [port]"""
import functools, http.server, os, sys

port = int(sys.argv[1]) if len(sys.argv) > 1 else int(os.environ.get("PORT", "8064"))
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "web")
H = http.server.SimpleHTTPRequestHandler
H.extensions_map = {**H.extensions_map, ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css",
                    ".svg": "image/svg+xml", ".json": "application/json", ".html": "text/html", ".bps": "application/octet-stream",
                    ".wasm": "application/wasm", ".png": "image/png"}
handler = functools.partial(H, directory=root)
with http.server.ThreadingHTTPServer(("127.0.0.1", port), handler) as httpd:
    print(f"Earth 64 is running at http://localhost:{port}/  (Ctrl+C to stop)", flush=True)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass
