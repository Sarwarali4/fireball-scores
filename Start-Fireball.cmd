@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Node.js 20 or newer is required. Install Node.js and run this file again.
  pause
  exit /b 1
)
echo Open http://127.0.0.1:8765/#scores after the server starts.
node server.cjs
if errorlevel 1 pause
