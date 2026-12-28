@echo off
rem Hosts LANcients for everybody on your network. Double-click to start, Ctrl+C to stop.
rem "pushd" also works when the folder lives inside WSL (\\wsl.localhost\...).
pushd "%~dp0"
where node >nul 2>nul || (echo Node.js was not found. Install it from https://nodejs.org and try again, or use LANcients.exe, which does not need it: see README. & pause & exit /b 1)
node server\index.js %*
popd
pause
