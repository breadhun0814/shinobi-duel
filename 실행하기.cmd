@echo off
setlocal
where node >nul 2>nul
if errorlevel 1 (
 echo Node.js is required. https://nodejs.org/
 pause
 exit /b 1
)
cd /d "%~dp0"
node scripts/build-game.cjs
if errorlevel 1 exit /b 1
node scripts/serve-static.cjs
pause
