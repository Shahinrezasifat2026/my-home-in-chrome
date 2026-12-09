@echo off
setlocal EnableDelayedExpansion
title Install My Home in Chrome Extension

:: Get the folder where this script is located (works on any PC / drive)
set "EXT_DIR=%~dp0"
if "%EXT_DIR:~-1%"=="\" set "EXT_DIR=%EXT_DIR:~0,-1%"

:: Copy extension folder path cleanly (no trailing newline/space) to clipboard
powershell -NoProfile -Command "Set-Clipboard -Value '%EXT_DIR%'" >nul 2>&1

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

:: Detect Chrome profiles from Local State
set "PROFILE_DIR="
set "LOCAL_STATE=%LocalAppData%\Google\Chrome\User Data\Local State"
if exist "%LOCAL_STATE%" (
  for /f "usebackq delims=" %%P in (`powershell -NoProfile -Command "$c = (Get-Content -Raw '%LOCAL_STATE%' | ConvertFrom-Json).profile.info_cache; if($c){ $i=1; foreach($p in $c.PSObject.Properties){ $n=$p.Value.name; $e=$p.Value.user_name; $lbl=if($e){$n+' ('+$e+')'}else{$n}; Write-Output ($i.ToString()+';'+$p.Name+';'+$lbl); $i++ } }"`) do (
    for /f "tokens=1,2,3 delims=;" %%A in ("%%P") do (
      set "P_DIR_%%A=%%B"
      set "P_LBL_%%A=%%C"
      set "P_COUNT=%%A"
    )
  )
)

if defined P_COUNT (
  if !P_COUNT! gtr 1 (
    echo   Available Chrome Profiles:
    echo   --------------------------------------------------
    for /l %%I in (1,1,!P_COUNT!) do (
      echo     [%%I] !P_LBL_%%I!  ^(!P_DIR_%%I!^)
    )
    echo.
    set "CHOICE="
    set /p "CHOICE=  Select profile number (1-!P_COUNT!, or Enter for [1]): "
    if not defined CHOICE set "CHOICE=1"
    if defined P_DIR_!CHOICE! (
      call set "PROFILE_DIR=%%P_DIR_!CHOICE!%%"
    ) else (
      set "PROFILE_DIR=!P_DIR_1!"
    )
    echo.
    echo   Selected profile: !PROFILE_DIR!
  ) else (
    set "PROFILE_DIR=!P_DIR_1!"
  )
)

echo   Launching Chrome on selected profile...
echo.
echo   To finish adding the extension in 3 seconds:
echo     1. Turn ON "Developer mode" ^(top-right of chrome://extensions^)
echo     2. Click "Load unpacked"
echo     3. Press Ctrl+V ^(path is already copied!^) and press Enter
echo.

if defined PROFILE_DIR (
  start "" "%BROWSER%" --profile-directory="%PROFILE_DIR%" --load-extension="%EXT_DIR%" "chrome://extensions/"
) else (
  start "" "%BROWSER%" --load-extension="%EXT_DIR%" "chrome://extensions/"
)
echo   Press any key after you finish, or close this window.
pause >nul
exit /b 0
