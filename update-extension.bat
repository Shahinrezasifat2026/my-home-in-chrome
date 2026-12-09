@echo off
setlocal EnableDelayedExpansion
title My Home in Chrome - Auto Updater
cd /d "%~dp0"

echo ==================================================
echo   My Home in Chrome - Auto Updater
echo ==================================================
echo.
echo   Target folder:
echo   %cd%
echo.
echo   [1/3] Downloading latest release from GitHub...

powershell -NoProfile -Command ^
  "$ErrorActionPreference='Stop'; ^
   $dest = '%cd%'; ^
   $tmpZip = Join-Path $env:TEMP 'mhic-update.zip'; ^
   $tmpDir = Join-Path $env:TEMP 'mhic-update-extract'; ^
   if(Test-Path $tmpZip){ Remove-Item $tmpZip -Force }; ^
   if(Test-Path $tmpDir){ Remove-Item $tmpDir -Recurse -Force }; ^
   $zipUrl = 'https://github.com/Shahinrezasifat2026/my-home-in-chrome/archive/refs/heads/main.zip'; ^
   try { ^
     $rel = Invoke-RestMethod 'https://api.github.com/repos/Shahinrezasifat2026/my-home-in-chrome/releases/latest' -TimeoutSec 6; ^
     $asset = $rel.assets | Where-Object { $_.name -like '*.zip' } | Select-Object -First 1; ^
     if($asset){ $zipUrl = $asset.browser_download_url } ^
   } catch {} ; ^
   Write-Host '  Downloading:' $zipUrl; ^
   Invoke-WebRequest $zipUrl -OutFile $tmpZip; ^
   Write-Host '  [2/3] Extracting and replacing extension files...'; ^
   Expand-Archive $tmpZip $tmpDir -Force; ^
   $src = $tmpDir; ^
   $nested = Get-ChildItem $tmpDir -Directory | Select-Object -First 1; ^
   if(-not (Test-Path (Join-Path $tmpDir 'manifest.json')) -and $nested){ $src = $nested.FullName }; ^
   Copy-Item -Path (Join-Path $src '*') -Destination $dest -Recurse -Force; ^
   Remove-Item $tmpZip -Force -ErrorAction SilentlyContinue; ^
   Remove-Item $tmpDir -Recurse -Force -ErrorAction SilentlyContinue; ^
   Write-Host '  [3/3] Extension folder updated successfully!'"

if %errorlevel% neq 0 (
    echo.
    echo   Update failed. Please check your internet connection and try again.
    pause
    exit /b 1
)

echo.
echo   Done! Click "Restart & Reload Extension" in Chrome (or reload in chrome://extensions).
pause
exit /b 0
