@echo off
rem Double-click to edit the portfolio: starts a local server and opens the editor.
rem Keep this window open while you work; close it when you are done.
title Portfolio Editor - keep this window open
cd /d "%~dp0"

where python >nul 2>nul
if errorlevel 1 (
  echo Python was not found. Install it from https://www.python.org/downloads/ and try again.
  pause
  exit /b 1
)

echo.
echo   Portfolio editor:  http://127.0.0.1:47321/admin/
echo   Site preview:      http://127.0.0.1:47321/
echo.
echo   Keep this window open while you edit. Close it to stop.
echo.

rem Open the editor in Chrome (or Edge, or the default browser) after the server has started.
start "" powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Seconds 2; $u='http://127.0.0.1:47321/admin/'; try { Start-Process chrome $u -ErrorAction Stop } catch { try { Start-Process msedge $u -ErrorAction Stop } catch { Start-Process $u } }"

python -m http.server 47321 --bind 127.0.0.1
if errorlevel 1 (
  echo.
  echo The server could not start. Port 47321 may already be in use - the editor may already be running.
  pause
)
