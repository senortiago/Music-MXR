@echo off
setlocal enabledelayedexpansion
title Music-MXR

echo ========================================================
echo               Music-MXR Auto Starter
echo ========================================================
echo.

cd /d "%~dp0"

:: 1. Check Node.js
where node >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Node.js was not found in your PATH.
    echo Please download and install Node.js from https://nodejs.org/
    echo.
    pause
    exit /b 1
)

:: 2. Check pnpm
set "PNPM_CMD=pnpm"
where pnpm >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [WARN] pnpm not found in PATH, attempting to use npx...
    where npx >nul 2>nul
    if %ERRORLEVEL% equ 0 (
        set "PNPM_CMD=npx pnpm"
    ) else (
        echo [ERROR] Neither pnpm nor npx was found.
        echo Please install pnpm by running: npm install -g pnpm
        echo.
        pause
        exit /b 1
    )
)

:: 3. Install dependencies if node_modules is missing
if not exist "node_modules" (
    echo [INFO] First-time setup: Installing dependencies...
    call %PNPM_CMD% install
    if %ERRORLEVEL% neq 0 (
        echo [ERROR] Failed to install dependencies.
        pause
        exit /b 1
    )
)

:: 4. Initialize SQLite Database if missing
if not exist "data\music_mxr.db" (
    echo [INFO] Initializing SQLite database...
    call %PNPM_CMD% --filter @workspace/db run push
)

:: 5. Launch API Server in background window
echo [INFO] Starting API server (port 8080)...
start "Music-MXR API Server" /min cmd /c "cd /d \"%~dp0\" && %PNPM_CMD% run dev:server"

:: 6. Automatically open browser to the app
echo [INFO] Opening browser at http://localhost:3000...
start "" "http://localhost:3000"

:: 7. Launch Frontend development server
echo [INFO] Starting Music-MXR frontend...
call %PNPM_CMD% --filter @workspace/music-mxr run dev

echo.
echo Music-MXR stopped.
pause
