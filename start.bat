\
@echo off
setlocal
cd /d %~dp0

echo Installing dependencies...
call npm install
if errorlevel 1 (
  echo npm install failed. Make sure Node.js 18+ is installed.
  pause
  exit /b 1
)

echo Starting overlay server...
call npm start
pause
