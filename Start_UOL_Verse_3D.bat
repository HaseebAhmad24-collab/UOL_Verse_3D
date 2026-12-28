@echo off
title UOL Verse 3D - Launcher
cd /d "%~dp0"

echo ============================================
echo   UOL Verse 3D - The University of Lahore
echo ============================================
echo.

where node >nul 2>nul
if %errorlevel% neq 0 (
  echo [ERROR] Node.js is not installed or not in PATH.
  echo Please install Node.js from https://nodejs.org/
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Installing dependencies for the first time...
  call npm install
  if %errorlevel% neq 0 (
    echo [ERROR] npm install failed.
    pause
    exit /b 1
  )
)

echo Starting UOL Verse 3D server and opening browser...
echo Press Ctrl+C in this window to stop the server.
echo.
call npm run dev -- --open
pause
