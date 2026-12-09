@echo off
setlocal EnableDelayedExpansion
title Install My Home in Chrome Extension

:: Get the folder where this script is located (works on any PC / drive)
set "EXT_DIR=%~dp0"
if "%EXT_DIR:~-1%"=="\" set "EXT_DIR=%EXT_DIR:~0,-1%"

:: Copy extension folder path to clipboard for instant Load Unpacked
echo %EXT_DIR%| clip

echo ==================================================
echo   My Home in Chrome - Extension Installer
echo ==================================================
echo.
echo   Extension folder:
echo   %EXT_DIR%
echo.
echo   [Copied folder path to clipboard]
echo.

:: Find installed browser (Chrome, Edge, or Brave)
set "BROWSER="
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" set "BROWSER=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not defined BROWSER if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" set "BROWSER=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not defined BROWSER if exist "%LocalAppData%\Google\Chrome\Application\chrome.exe" set "BROWSER=%LocalAppData%\Google\Chrome\Application\chrome.exe"

if not defined BROWSER if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" set "BROWSER=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not defined BROWSER if exist "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" set "BROWSER=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"

if not defined BROWSER if exist "%ProgramFiles%\BraveSoftware\Brave-Browser\Application\brave.exe" set "BROWSER=%ProgramFiles%\BraveSoftware\Brave-Browser\Application\brave.exe"
if not defined BROWSER if exist "%LocalAppData%\BraveSoftware\Brave-Browser\Application\brave.exe" set "BROWSER=%LocalAppData%\BraveSoftware\Brave-Browser\Application\brave.exe"

if not defined BROWSER (
  echo   Could not auto-detect Chrome, Edge, or Brave.
  echo   Open your browser's Extensions page, enable Developer mode,
  echo   click "Load unpacked", and press Ctrl+V to paste the path.
  echo.
  pause
  exit /b 1
)

echo   Launching browser...
echo   If the extension does not appear automatically:
echo     1. Turn ON "Developer mode" ^(top-right^)
echo     2. Click "Load unpacked"
echo     3. Press Ctrl+V and press Enter
echo.

start "" "%BROWSER%" --load-extension="%EXT_DIR%" "chrome://extensions/"
timeout /t 2 >nul
exit /b 0
