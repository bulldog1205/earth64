@echo off
rem Earth 64 - start the page on http://localhost:8064 and open the browser (Windows).
rem Needs Python 3 or Node.js.
cd /d "%~dp0"
set PORT=8064
where node >nul 2>nul && (
  start "" "http://localhost:%PORT%/"
  node serve.mjs %PORT%
  goto :eof
)
where py >nul 2>nul && (
  start "" "http://localhost:%PORT%/"
  py -3 serve.py %PORT%
  goto :eof
)
where python >nul 2>nul && (
  python -c "import sys; sys.exit(sys.version_info[0] < 3)" && (
    start "" "http://localhost:%PORT%/"
    python serve.py %PORT%
    goto :eof
  )
)
echo Earth 64 needs Python 3 or Node.js to serve the page locally.
echo Install one of them from python.org or nodejs.org, or use the online version.
pause
