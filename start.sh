#!/bin/sh
# Earth 64 - start the page on http://localhost:8064 and open the browser (Linux / macOS).
# Needs Python 3 or Node.js (one of them is on most systems already).
cd "$(dirname "$0")" || exit 1
PORT="${PORT:-8064}"
URL="http://localhost:$PORT/"

open_browser() {
  sleep 1
  if command -v xdg-open >/dev/null 2>&1; then xdg-open "$URL" >/dev/null 2>&1
  elif command -v open >/dev/null 2>&1; then open "$URL"
  else echo "Open $URL in your browser."; fi
}

if command -v python3 >/dev/null 2>&1; then
  open_browser &
  exec python3 serve.py "$PORT"
elif command -v node >/dev/null 2>&1; then
  open_browser &
  exec node serve.mjs "$PORT"
elif command -v python >/dev/null 2>&1 && python -c 'import sys; sys.exit(sys.version_info[0] < 3)'; then
  open_browser &
  exec python serve.py "$PORT"
else
  echo "Earth 64 needs Python 3 or Node.js to serve the page locally."
  echo "Install one of them (python.org or nodejs.org), or use the online version."
  exit 1
fi
