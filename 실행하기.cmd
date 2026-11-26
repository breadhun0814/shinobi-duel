@echo off
setlocal
where node >nul 2>nul
if errorlevel 1 (
 echo Node.js is required. https://nodejs.org/
 pause
 exit /b 1
)
echo Open http://127.0.0.1:8768/lesson7.html
node "%~dp0server.cjs"
pause
