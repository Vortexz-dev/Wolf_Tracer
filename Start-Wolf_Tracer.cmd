@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js 22 veya daha yeni bir surum gerekli.
  pause
  exit /b 1
)
start "" /min powershell -NoProfile -Command "Start-Sleep -Milliseconds 1100; Start-Process http://127.0.0.1:8787"
if exist ".env" (
  node --env-file=.env server.mjs
) else (
  node server.mjs
)
pause
