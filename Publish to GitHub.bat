@echo off
rem Double-click to publish your saved edits to the live site (GitHub Pages).
title Publish portfolio to GitHub
cd /d "%~dp0"

where git >nul 2>nul
if errorlevel 1 (
  echo Git was not found. Install it from https://git-scm.com/download/win and try again.
  goto end
)

echo.
echo   Checking for changes...
echo.
git status --short > "%TEMP%\portfolio-changes.txt"
for %%A in ("%TEMP%\portfolio-changes.txt") do set SIZE=%%~zA
if not "%SIZE%"=="0" goto changed

rem No new edits, but an earlier publish may have failed after recording them.
set "WAITING=0"
for /f %%N in ('git rev-list --count origin/main..HEAD') do set "WAITING=%%N"
if "%WAITING%"=="0" (
  echo   Nothing to publish: the live site already matches this folder.
  goto end
)
echo   An earlier publish did not finish. Uploading it now...
echo.
goto upload

:changed

echo   These files changed:
echo.
type "%TEMP%\portfolio-changes.txt"
echo.
set "ANSWER="
set /p "ANSWER=  Publish these changes to the live site? Type Y and press Enter: "
if /i not "%ANSWER%"=="Y" (
  echo.
  echo   Cancelled. Nothing was published.
  goto end
)

echo.
git add -A
git commit -q -m "Update content (%DATE% %TIME:~0,5%)"

:upload
git push
if errorlevel 1 (
  echo.
  echo   Publishing failed. Check your internet connection and run this file again.
  echo   If it says you are not signed in, run:  gh auth login
  goto end
)

echo.
echo   Done. The live site updates in about a minute:
echo   https://abbasjazini.github.io/portfolio/

:end
del "%TEMP%\portfolio-changes.txt" 2>nul
echo.
pause
